import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AvailabilityStatus,
  LocationType,
  PropertyStatus,
} from '@prisma/client';
import { randomBytes } from 'crypto';
import {
  canOwnerTransition,
  LISTING_DEFAULTS,
  slugify,
  type OwnerDashboardSummaryDto,
} from '@bodifind/contracts';
import {
  getPublicEligiblePropertyWhere,
  mapPropertyDetail,
  mapPropertySummary,
  propertyDetailInclude,
  propertySummaryInclude,
} from '../../common/services/property-mapper';
import { PrismaService } from '../../database/prisma.service';
import { SpatialPropertiesRepository } from '../../database/spatial-properties.repository';
import type {
  CreatePropertyDto,
  RecordContactEventDto,
  UpdateAvailabilityDto,
  UpdatePropertyDto,
} from './properties.dto';

@Injectable()
export class PropertiesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly spatialRepo: SpatialPropertiesRepository,
  ) {}

  async generateUniqueSlug(title: string, locationSlug?: string): Promise<string> {
    const base = slugify(locationSlug ? `${title}-${locationSlug}` : title) || 'property';
    const candidate = base.slice(0, 120);
    const existing = await this.prisma.property.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
    const suffix = randomBytes(3).toString('hex');
    return `${candidate.slice(0, 110)}-${suffix}`;
  }

  async getPublicPropertyBySlug(slug: string, viewerUserId?: string) {
    const property = await this.prisma.property.findFirst({
      where: {
        slug,
        ...getPublicEligiblePropertyWhere(),
      },
      include: propertyDetailInclude,
    });

    if (!property) {
      throw new NotFoundException('Listing not found or no longer available.');
    }

    // Best-effort view increment
    this.prisma.property
      .update({ where: { id: property.id }, data: { viewCount: { increment: 1 } } })
      .catch(() => undefined);

    let isFavourited = false;
    if (viewerUserId) {
      const fav = await this.prisma.favourite.findUnique({
        where: { userId_propertyId: { userId: viewerUserId, propertyId: property.id } },
      });
      isFavourited = Boolean(fav);
    }

    const similarRaw = await this.prisma.property.findMany({
      where: {
        ...getPublicEligiblePropertyWhere(),
        id: { not: property.id },
        OR: [
          { locationId: property.locationId },
          { propertyType: property.propertyType },
        ],
      },
      include: propertySummaryInclude,
      orderBy: { publishedAt: 'desc' },
      take: 4,
    });

    return {
      property: mapPropertyDetail(property, { isFavourited }),
      similar: similarRaw.map((p) => mapPropertySummary(p)),
    };
  }

  async recordContactClick(propertyId: string, dto: RecordContactEventDto) {
    const property = await this.prisma.property.findFirst({
      where: {
        id: propertyId,
        ...getPublicEligiblePropertyWhere(),
      },
      select: { id: true },
    });
    if (!property) {
      throw new NotFoundException('Property not found.');
    }
    await this.prisma.propertyContactEvent.create({
      data: {
        propertyId: property.id,
        channel: dto.channel,
      },
    });
    return { recorded: true };
  }

  async getOwnerSummary(ownerId: string): Promise<OwnerDashboardSummaryDto> {
    const [grouped, totalContactClicks] = await Promise.all([
      this.prisma.property.groupBy({
        by: ['status'],
        where: { ownerId, status: { not: PropertyStatus.DELETED } },
        _count: { _all: true },
      }),
      this.prisma.propertyContactEvent.count({
        where: { property: { ownerId } },
      }),
    ]);

    const countMap = new Map<PropertyStatus, number>();
    let total = 0;
    for (const row of grouped) {
      countMap.set(row.status, row._count._all);
      total += row._count._all;
    }

    return {
      totalListings: total,
      approvedListings: countMap.get(PropertyStatus.APPROVED) ?? 0,
      pendingListings: countMap.get(PropertyStatus.PENDING_REVIEW) ?? 0,
      changesRequestedListings: countMap.get(PropertyStatus.CHANGES_REQUESTED) ?? 0,
      rejectedListings: countMap.get(PropertyStatus.REJECTED) ?? 0,
      pausedListings: countMap.get(PropertyStatus.PAUSED) ?? 0,
      rentedListings: countMap.get(PropertyStatus.RENTED) ?? 0,
      draftListings: countMap.get(PropertyStatus.DRAFT) ?? 0,
      expiredListings: countMap.get(PropertyStatus.EXPIRED) ?? 0,
      totalContactClicks,
    };
  }

  async listOwnerProperties(ownerId: string, status?: PropertyStatus) {
    const properties = await this.prisma.property.findMany({
      where: {
        ownerId,
        status: status ? status : { not: PropertyStatus.DELETED },
      },
      include: {
        ...propertySummaryInclude,
        _count: { select: { contactEvents: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return properties.map((p) => ({
      ...mapPropertySummary(p),
      moderationNote: p.moderationNote,
      expiresAt: p.expiresAt ? p.expiresAt.toISOString() : null,
      contactClickCount: p._count.contactEvents,
      viewCount: p.viewCount,
    }));
  }

  async getOwnerProperty(ownerId: string, propertyId: string) {
    const property = await this.prisma.property.findFirst({
      where: { id: propertyId, status: { not: PropertyStatus.DELETED } },
      include: {
        ...propertyDetailInclude,
        statusHistory: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            actor: { select: { fullName: true, role: true } },
          },
        },
      },
    });

    if (!property) {
      throw new NotFoundException('Property not found.');
    }
    if (property.ownerId !== ownerId) {
      throw new ForbiddenException('You do not have access to this listing.');
    }

    return {
      ...mapPropertyDetail(property, { includeOwnerMetrics: true, includeModeration: true }),
      statusHistory: property.statusHistory.map((h) => ({
        id: h.id,
        fromStatus: h.fromStatus,
        toStatus: h.toStatus,
        reason: h.reason,
        actorName: h.actor.fullName,
        actorRole: h.actor.role,
        createdAt: h.createdAt.toISOString(),
      })),
    };
  }

  async createOwnerProperty(ownerId: string, dto: CreatePropertyDto) {
    if (dto.monthlyRentLkr <= 0) {
      throw new BadRequestException('Monthly rent must be greater than zero.');
    }
    if (dto.depositLkr !== undefined && dto.depositLkr !== null && dto.depositLkr < 0) {
      throw new BadRequestException('Deposit cannot be negative.');
    }

    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
      select: { id: true, slug: true, type: true },
    });
    if (!location || location.type === LocationType.PROVINCE) {
      throw new BadRequestException('Please select a valid district or city location.');
    }

    const facilityIds = await this.validateFacilityIds(dto.facilityIds ?? []);
    const slug = await this.generateUniqueSlug(dto.title, location.slug);

    const created = await this.prisma.$transaction(async (tx) => {
      const prop = await tx.property.create({
        data: {
          ownerId,
          locationId: dto.locationId,
          slug,
          title: dto.title,
          description: dto.description,
          propertyType: dto.propertyType,
          roomType: dto.roomType,
          monthlyRentLkr: dto.monthlyRentLkr,
          depositLkr: dto.depositLkr ?? null,
          additionalCharges: dto.additionalCharges ?? null,
          publicAddressNote: dto.publicAddressNote,
          latitude: dto.latitude ?? null,
          longitude: dto.longitude ?? null,
          genderSuitability: dto.genderSuitability,
          availableRooms: dto.availableRooms,
          availabilityStatus:
            dto.availableRooms > 0 ? AvailabilityStatus.AVAILABLE : AvailabilityStatus.UNAVAILABLE,
          bathroomType: dto.bathroomType,
          furnishing: dto.furnishing,
          meals: dto.meals,
          parking: dto.parking,
          minimumStayMonths: dto.minimumStayMonths ?? null,
          houseRules: dto.houseRules ?? null,
          contactPhone: dto.contactPhone || null,
          whatsappNumber: dto.whatsappNumber || null,
          status: PropertyStatus.DRAFT,
          lastConfirmedAt: new Date(),
          facilities: {
            create: facilityIds.map((facilityId) => ({ facilityId })),
          },
        },
        include: propertyDetailInclude,
      });

      await tx.propertyStatusHistory.create({
        data: {
          propertyId: prop.id,
          actorId: ownerId,
          fromStatus: null,
          toStatus: PropertyStatus.DRAFT,
          reason: 'Draft listing created by owner',
        },
      });

      return prop;
    });

    if (dto.latitude !== undefined && dto.longitude !== undefined) {
      await this.spatialRepo.setPropertyPoint(created.id, dto.latitude, dto.longitude);
    }

    return mapPropertyDetail(created, { includeOwnerMetrics: true, includeModeration: true });
  }

  async updateOwnerProperty(ownerId: string, propertyId: string, dto: UpdatePropertyDto) {
    const existing = await this.assertOwnership(ownerId, propertyId);

    if (!canOwnerTransition('edit', existing.status)) {
      throw new BadRequestException(
        `Listings in ${existing.status} status cannot be edited directly.`,
      );
    }

    if (dto.locationId) {
      const location = await this.prisma.location.findUnique({
        where: { id: dto.locationId },
        select: { id: true, type: true },
      });
      if (!location || location.type === LocationType.PROVINCE) {
        throw new BadRequestException('Please select a valid district or city location.');
      }
    }

    const facilityIds =
      dto.facilityIds !== undefined ? await this.validateFacilityIds(dto.facilityIds) : undefined;

    const updated = await this.prisma.$transaction(async (tx) => {
      if (facilityIds !== undefined) {
        await tx.propertyFacility.deleteMany({ where: { propertyId } });
        if (facilityIds.length > 0) {
          await tx.propertyFacility.createMany({
            data: facilityIds.map((facilityId) => ({ propertyId, facilityId })),
          });
        }
      }

      return tx.property.update({
        where: { id: propertyId },
        data: {
          ...(dto.title !== undefined ? { title: dto.title } : {}),
          ...(dto.description !== undefined ? { description: dto.description } : {}),
          ...(dto.propertyType !== undefined ? { propertyType: dto.propertyType } : {}),
          ...(dto.roomType !== undefined ? { roomType: dto.roomType } : {}),
          ...(dto.monthlyRentLkr !== undefined ? { monthlyRentLkr: dto.monthlyRentLkr } : {}),
          ...(dto.depositLkr !== undefined ? { depositLkr: dto.depositLkr } : {}),
          ...(dto.additionalCharges !== undefined ? { additionalCharges: dto.additionalCharges } : {}),
          ...(dto.locationId !== undefined ? { locationId: dto.locationId } : {}),
          ...(dto.publicAddressNote !== undefined ? { publicAddressNote: dto.publicAddressNote } : {}),
          ...(dto.latitude !== undefined ? { latitude: dto.latitude } : {}),
          ...(dto.longitude !== undefined ? { longitude: dto.longitude } : {}),
          ...(dto.genderSuitability !== undefined ? { genderSuitability: dto.genderSuitability } : {}),
          ...(dto.availableRooms !== undefined ? { availableRooms: dto.availableRooms } : {}),
          ...(dto.bathroomType !== undefined ? { bathroomType: dto.bathroomType } : {}),
          ...(dto.furnishing !== undefined ? { furnishing: dto.furnishing } : {}),
          ...(dto.meals !== undefined ? { meals: dto.meals } : {}),
          ...(dto.parking !== undefined ? { parking: dto.parking } : {}),
          ...(dto.minimumStayMonths !== undefined ? { minimumStayMonths: dto.minimumStayMonths } : {}),
          ...(dto.houseRules !== undefined ? { houseRules: dto.houseRules } : {}),
          ...(dto.contactPhone !== undefined ? { contactPhone: dto.contactPhone || null } : {}),
          ...(dto.whatsappNumber !== undefined ? { whatsappNumber: dto.whatsappNumber || null } : {}),
        },
        include: propertyDetailInclude,
      });
    });

    if (dto.latitude !== undefined || dto.longitude !== undefined) {
      await this.spatialRepo.setPropertyPoint(
        propertyId,
        dto.latitude !== undefined ? dto.latitude : existing.latitude,
        dto.longitude !== undefined ? dto.longitude : existing.longitude,
      );
    }

    return mapPropertyDetail(updated, { includeOwnerMetrics: true, includeModeration: true });
  }

  async submitForReview(ownerId: string, propertyId: string) {
    const existing = await this.assertOwnership(ownerId, propertyId);

    if (!canOwnerTransition('submit', existing.status)) {
      throw new BadRequestException(
        `Cannot submit a listing with status ${existing.status}.`,
      );
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const prop = await tx.property.update({
        where: { id: propertyId },
        data: {
          status: PropertyStatus.PENDING_REVIEW,
          moderationNote: null,
          lastConfirmedAt: new Date(),
        },
        include: propertyDetailInclude,
      });
      await tx.propertyStatusHistory.create({
        data: {
          propertyId,
          actorId: ownerId,
          fromStatus: existing.status,
          toStatus: PropertyStatus.PENDING_REVIEW,
          reason: 'Submitted by owner for admin review',
        },
      });
      return prop;
    });

    return mapPropertyDetail(updated, { includeOwnerMetrics: true, includeModeration: true });
  }

  async pauseListing(ownerId: string, propertyId: string) {
    const existing = await this.assertOwnership(ownerId, propertyId);
    if (!canOwnerTransition('pause', existing.status)) {
      throw new BadRequestException('Only approved listings can be paused.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const prop = await tx.property.update({
        where: { id: propertyId },
        data: { status: PropertyStatus.PAUSED },
        include: propertyDetailInclude,
      });
      await tx.propertyStatusHistory.create({
        data: {
          propertyId,
          actorId: ownerId,
          fromStatus: existing.status,
          toStatus: PropertyStatus.PAUSED,
          reason: 'Paused by owner',
        },
      });
      return prop;
    });

    return mapPropertyDetail(updated, { includeOwnerMetrics: true, includeModeration: true });
  }

  async renewListing(ownerId: string, propertyId: string) {
    const existing = await this.assertOwnership(ownerId, propertyId);
    if (!canOwnerTransition('renew', existing.status)) {
      throw new BadRequestException(
        'Only paused, expired, or rented listings can be renewed.',
      );
    }

    // Never bypass moderation: only restore APPROVED if it was previously approved by an admin.
    const priorApproval = await this.prisma.propertyStatusHistory.findFirst({
      where: { propertyId, toStatus: PropertyStatus.APPROVED },
      select: { id: true },
    });

    const nextStatus = priorApproval ? PropertyStatus.APPROVED : PropertyStatus.PENDING_REVIEW;
    const nextExpiry = new Date(
      Date.now() + LISTING_DEFAULTS.LISTING_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
    );

    const updated = await this.prisma.$transaction(async (tx) => {
      const prop = await tx.property.update({
        where: { id: propertyId },
        data: {
          status: nextStatus,
          availabilityStatus:
            existing.availableRooms > 0
              ? AvailabilityStatus.AVAILABLE
              : AvailabilityStatus.LIMITED,
          lastConfirmedAt: new Date(),
          ...(nextStatus === PropertyStatus.APPROVED ? { expiresAt: nextExpiry } : {}),
        },
        include: propertyDetailInclude,
      });
      await tx.propertyStatusHistory.create({
        data: {
          propertyId,
          actorId: ownerId,
          fromStatus: existing.status,
          toStatus: nextStatus,
          reason:
            nextStatus === PropertyStatus.APPROVED
              ? 'Renewed by owner for another 60 days'
              : 'Renewed and routed for moderation',
        },
      });
      return prop;
    });

    return mapPropertyDetail(updated, { includeOwnerMetrics: true, includeModeration: true });
  }

  async updateAvailability(ownerId: string, propertyId: string, dto: UpdateAvailabilityDto) {
    const existing = await this.assertOwnership(ownerId, propertyId);
    if (existing.status === PropertyStatus.DELETED || existing.status === PropertyStatus.SUSPENDED) {
      throw new BadRequestException('Cannot update availability for this listing.');
    }

    const markRented =
      dto.availabilityStatus === AvailabilityStatus.RENTED &&
      existing.status === PropertyStatus.APPROVED;

    const updated = await this.prisma.$transaction(async (tx) => {
      const prop = await tx.property.update({
        where: { id: propertyId },
        data: {
          availabilityStatus: dto.availabilityStatus,
          availableRooms: dto.availabilityStatus === AvailabilityStatus.RENTED ? 0 : dto.availableRooms,
          lastConfirmedAt: new Date(),
          ...(markRented ? { status: PropertyStatus.RENTED } : {}),
        },
        include: propertyDetailInclude,
      });

      if (markRented) {
        await tx.propertyStatusHistory.create({
          data: {
            propertyId,
            actorId: ownerId,
            fromStatus: existing.status,
            toStatus: PropertyStatus.RENTED,
            reason: 'Marked as rented by owner',
          },
        });
      }

      return prop;
    });

    return mapPropertyDetail(updated, { includeOwnerMetrics: true, includeModeration: true });
  }

  async deleteOwnerProperty(ownerId: string, propertyId: string) {
    const existing = await this.assertOwnership(ownerId, propertyId);
    if (!canOwnerTransition('delete', existing.status)) {
      throw new BadRequestException(
        'Pause or contact support before archiving an active or suspended listing.',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.property.update({
        where: { id: propertyId },
        data: { status: PropertyStatus.DELETED },
      });
      await tx.propertyStatusHistory.create({
        data: {
          propertyId,
          actorId: ownerId,
          fromStatus: existing.status,
          toStatus: PropertyStatus.DELETED,
          reason: 'Deleted by owner',
        },
      });
    });

    return { deleted: true };
  }

  private async assertOwnership(ownerId: string, propertyId: string) {
    const property = await this.prisma.property.findFirst({
      where: { id: propertyId, status: { not: PropertyStatus.DELETED } },
      select: {
        id: true,
        ownerId: true,
        status: true,
        availableRooms: true,
        latitude: true,
        longitude: true,
      },
    });
    if (!property) {
      throw new NotFoundException('Property not found.');
    }
    if (property.ownerId !== ownerId) {
      throw new ForbiddenException('You cannot modify another owner\'s listing.');
    }
    return property;
  }

  private async validateFacilityIds(ids: string[]): Promise<string[]> {
    const uniqueIds = Array.from(new Set(ids));
    if (uniqueIds.length === 0) return [];
    const found = await this.prisma.facility.findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true },
    });
    if (found.length !== uniqueIds.length) {
      throw new BadRequestException('One or more selected facilities are invalid.');
    }
    return uniqueIds;
  }
}
