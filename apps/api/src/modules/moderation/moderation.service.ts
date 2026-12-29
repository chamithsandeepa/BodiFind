import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AccountStatus,
  Prisma,
  PropertyStatus,
  ReportStatus,
  UserRole,
} from '@prisma/client';
import {
  canAdminTransition,
  canTransitionReportStatus,
  LISTING_DEFAULTS,
  type AdminOverviewDto,
} from '@bodifind/contracts';
import {
  mapPropertyDetail,
  mapPropertySummary,
  propertyDetailInclude,
  propertySummaryInclude,
} from '../../common/services/property-mapper';
import { PrismaService } from '../../database/prisma.service';
import type {
  AdminListPropertiesQueryDto,
  AdminListUsersQueryDto,
  UpdateReportAdminDto,
  UpdateUserStatusDto,
} from './moderation.dto';

@Injectable()
export class ModerationService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(): Promise<AdminOverviewDto> {
    const [
      totalUsers,
      totalOwners,
      totalListings,
      approvedListings,
      pendingReviews,
      rejectedListings,
      openReports,
    ] = await Promise.all([
      this.prisma.user.count({ where: { status: { not: AccountStatus.DELETED } } }),
      this.prisma.user.count({
        where: { role: UserRole.OWNER, status: { not: AccountStatus.DELETED } },
      }),
      this.prisma.property.count({ where: { status: { not: PropertyStatus.DELETED } } }),
      this.prisma.property.count({ where: { status: PropertyStatus.APPROVED } }),
      this.prisma.property.count({ where: { status: PropertyStatus.PENDING_REVIEW } }),
      this.prisma.property.count({ where: { status: PropertyStatus.REJECTED } }),
      this.prisma.propertyReport.count({
        where: { status: { in: [ReportStatus.OPEN, ReportStatus.UNDER_REVIEW] } },
      }),
    ]);

    return {
      totalUsers,
      totalOwners,
      totalListings,
      approvedListings,
      pendingReviews,
      rejectedListings,
      openReports,
    };
  }

  async listProperties(query: AdminListPropertiesQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.PropertyWhereInput = {
      ...(query.status ? { status: query.status } : { status: { not: PropertyStatus.DELETED } }),
      ...(query.q?.trim()
        ? {
            OR: [
              { title: { contains: query.q.trim(), mode: 'insensitive' } },
              { slug: { contains: query.q.trim(), mode: 'insensitive' } },
              { owner: { email: { contains: query.q.trim(), mode: 'insensitive' } } },
              { owner: { fullName: { contains: query.q.trim(), mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [total, items] = await Promise.all([
      this.prisma.property.count({ where }),
      this.prisma.property.findMany({
        where,
        include: {
          ...propertySummaryInclude,
          owner: { select: { id: true, fullName: true, email: true } },
          _count: { select: { reports: true } },
        },
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take: limit,
      }),
    ]);

    return {
      items: items.map((p) => ({
        ...mapPropertySummary(p),
        owner: p.owner,
        moderationNote: p.moderationNote,
        reportCount: p._count.reports,
      })),
      meta: {
        page,
        limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
      },
    };
  }

  async getPropertyDetail(propertyId: string) {
    const property = await this.prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        ...propertyDetailInclude,
        owner: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            status: true,
            createdAt: true,
            ownerProfile: { select: { businessName: true, whatsappNumber: true } },
          },
        },
        statusHistory: {
          orderBy: { createdAt: 'desc' },
          include: { actor: { select: { fullName: true, role: true } } },
        },
        reports: {
          orderBy: { createdAt: 'desc' },
          include: { reporter: { select: { id: true, fullName: true, email: true } } },
        },
      },
    });
    if (!property) throw new NotFoundException('Property not found.');

    return {
      ...mapPropertyDetail(property, { includeOwnerMetrics: true, includeModeration: true }),
      ownerAccount: {
        id: property.owner.id,
        fullName: property.owner.fullName,
        email: property.owner.email,
        status: property.owner.status,
      },
      statusHistory: property.statusHistory.map((h) => ({
        id: h.id,
        fromStatus: h.fromStatus,
        toStatus: h.toStatus,
        reason: h.reason,
        actorName: h.actor.fullName,
        actorRole: h.actor.role,
        createdAt: h.createdAt.toISOString(),
      })),
      reports: property.reports.map((r) => ({
        id: r.id,
        reason: r.reason,
        description: r.description,
        status: r.status,
        adminNotes: r.adminNotes,
        reporter: r.reporter,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  }

  async transitionProperty(
    adminId: string,
    propertyId: string,
    targetStatus: PropertyStatus,
    action: string,
    reason?: string,
  ) {
    const property = await this.prisma.property.findUnique({ where: { id: propertyId } });
    if (!property) throw new NotFoundException('Property not found.');

    if (!canAdminTransition(property.status, targetStatus)) {
      throw new BadRequestException(
        `Cannot transition property from ${property.status} to ${targetStatus}.`,
      );
    }

    const now = new Date();
    const expiresAt =
      targetStatus === PropertyStatus.APPROVED
        ? new Date(now.getTime() + LISTING_DEFAULTS.LISTING_EXPIRY_DAYS * 24 * 60 * 60 * 1000)
        : undefined;

    const updated = await this.prisma.$transaction(async (tx) => {
      const prop = await tx.property.update({
        where: { id: propertyId },
        data: {
          status: targetStatus,
          moderationNote:
            targetStatus === PropertyStatus.APPROVED ? null : reason ?? property.moderationNote,
          ...(targetStatus === PropertyStatus.APPROVED
            ? {
                publishedAt: property.publishedAt ?? now,
                expiresAt,
                lastConfirmedAt: now,
              }
            : {}),
        },
        include: propertyDetailInclude,
      });

      await tx.propertyStatusHistory.create({
        data: {
          propertyId,
          actorId: adminId,
          fromStatus: property.status,
          toStatus: targetStatus,
          reason: reason ?? action,
        },
      });

      await tx.adminAuditLog.create({
        data: {
          actorId: adminId,
          action,
          entityType: 'PROPERTY',
          entityId: propertyId,
          reason: reason ?? null,
          metadata: {
            fromStatus: property.status,
            toStatus: targetStatus,
            propertyTitle: property.title,
          },
        },
      });

      return prop;
    });

    return mapPropertyDetail(updated, { includeModeration: true, includeOwnerMetrics: true });
  }

  async listReports(status?: ReportStatus, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where: Prisma.PropertyReportWhereInput = status ? { status } : {};

    const [total, reports] = await Promise.all([
      this.prisma.propertyReport.count({ where }),
      this.prisma.propertyReport.findMany({
        where,
        include: {
          property: { select: { id: true, title: true, slug: true, status: true } },
          reporter: { select: { id: true, fullName: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return {
      items: reports.map((r) => ({
        id: r.id,
        propertyId: r.property.id,
        propertyTitle: r.property.title,
        propertySlug: r.property.slug,
        reason: r.reason,
        description: r.description,
        status: r.status,
        adminNotes: r.adminNotes,
        createdAt: r.createdAt.toISOString(),
        reviewedAt: r.reviewedAt ? r.reviewedAt.toISOString() : null,
        reporter: r.reporter,
      })),
      meta: {
        page,
        limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
      },
    };
  }

  async updateReport(adminId: string, reportId: string, dto: UpdateReportAdminDto) {
    const existing = await this.prisma.propertyReport.findUnique({ where: { id: reportId } });
    if (!existing) throw new NotFoundException('Report not found.');

    if (
      dto.status !== existing.status &&
      !canTransitionReportStatus(existing.status, dto.status)
    ) {
      throw new BadRequestException(
        `Cannot transition report from ${existing.status} to ${dto.status}.`,
      );
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const report = await tx.propertyReport.update({
        where: { id: reportId },
        data: {
          status: dto.status,
          ...(dto.adminNotes !== undefined ? { adminNotes: dto.adminNotes } : {}),
          reviewedBy: adminId,
          reviewedAt: new Date(),
        },
        include: {
          property: { select: { id: true, title: true, slug: true } },
          reporter: { select: { id: true, fullName: true, email: true } },
        },
      });

      await tx.adminAuditLog.create({
        data: {
          actorId: adminId,
          action: 'REPORT_UPDATED',
          entityType: 'PROPERTY_REPORT',
          entityId: reportId,
          reason: dto.adminNotes ?? `Status updated to ${dto.status}`,
          metadata: { fromStatus: existing.status, toStatus: dto.status },
        },
      });

      return report;
    });

    return {
      id: updated.id,
      propertyId: updated.property.id,
      propertyTitle: updated.property.title,
      propertySlug: updated.property.slug,
      reason: updated.reason,
      description: updated.description,
      status: updated.status,
      adminNotes: updated.adminNotes,
      createdAt: updated.createdAt.toISOString(),
      reviewedAt: updated.reviewedAt ? updated.reviewedAt.toISOString() : null,
      reporter: updated.reporter,
    };
  }

  async listUsers(query: AdminListUsersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
      ...(query.role ? { role: query.role } : {}),
      ...(query.status ? { status: query.status } : { status: { not: AccountStatus.DELETED } }),
      ...(query.q?.trim()
        ? {
            OR: [
              { fullName: { contains: query.q.trim(), mode: 'insensitive' } },
              { email: { contains: query.q.trim(), mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          lastLoginAt: true,
          createdAt: true,
          _count: { select: { properties: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return {
      items: users.map((u) => ({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone,
        role: u.role,
        status: u.status,
        emailVerifiedAt: u.emailVerifiedAt ? u.emailVerifiedAt.toISOString() : null,
        lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
        propertyCount: u._count.properties,
        createdAt: u.createdAt.toISOString(),
      })),
      meta: {
        page,
        limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
      },
    };
  }

  async updateUserStatus(adminId: string, userId: string, dto: UpdateUserStatusDto) {
    if (adminId === userId) {
      throw new BadRequestException('You cannot suspend or modify your own admin account status.');
    }
    if (dto.status !== AccountStatus.ACTIVE && dto.status !== AccountStatus.SUSPENDED) {
      throw new BadRequestException('Status must be ACTIVE or SUSPENDED.');
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.status === AccountStatus.DELETED) {
      throw new NotFoundException('User not found.');
    }
    if (user.role === UserRole.ADMIN) {
      throw new BadRequestException('Administrator account status cannot be modified here.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const res = await tx.user.update({
        where: { id: userId },
        data: { status: dto.status },
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          status: true,
        },
      });

      if (dto.status === AccountStatus.SUSPENDED) {
        await tx.refreshToken.updateMany({
          where: { userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      await tx.adminAuditLog.create({
        data: {
          actorId: adminId,
          action: dto.status === AccountStatus.SUSPENDED ? 'USER_SUSPENDED' : 'USER_REACTIVATED',
          entityType: 'USER',
          entityId: userId,
          reason: dto.reason,
          metadata: { fromStatus: user.status, toStatus: dto.status, email: user.email },
        },
      });

      return res;
    });

    return updated;
  }

  async listAuditLogs(page = 1, limit = 30) {
    const skip = (page - 1) * limit;
    const [total, logs] = await Promise.all([
      this.prisma.adminAuditLog.count(),
      this.prisma.adminAuditLog.findMany({
        include: { actor: { select: { fullName: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return {
      items: logs.map((l) => ({
        id: l.id,
        actorId: l.actorId,
        actorName: l.actor.fullName,
        actorEmail: l.actor.email,
        action: l.action,
        entityType: l.entityType,
        entityId: l.entityId,
        reason: l.reason,
        metadata: l.metadata as Record<string, unknown> | null,
        createdAt: l.createdAt.toISOString(),
      })),
      meta: {
        page,
        limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
      },
    };
  }
}
