import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AccountStatus, UserRole, VerificationTokenType } from '@prisma/client';
import * as argon2 from 'argon2';
import { createHash, randomBytes, randomUUID } from 'crypto';
import type { AuthUserDto } from '@bodifind/contracts';
import { EmailService } from '../../common/services/email.service';
import { PrismaService } from '../../database/prisma.service';
import type { LoginDto, RegisterDto, ResetPasswordDto } from './auth.dto';

interface SessionMeta {
  userAgent?: string;
  ipAddress?: string;
}

export interface TokenBundle {
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
  user: AuthUserDto;
}

function hashOpaqueToken(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

function parseDurationMs(ttl: string, fallbackMs: number): number {
  const match = ttl.trim().match(/^(\d+)([smhd])$/);
  if (!match) return fallbackMs;
  const amount = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return amount * (multipliers[unit] ?? 1000);
}

export function mapAuthUser(user: {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  status: AccountStatus;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  ownerProfile?: {
    businessName: string | null;
    whatsappNumber: string | null;
    bio: string | null;
  } | null;
}): AuthUserDto {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
    emailVerifiedAt: user.emailVerifiedAt ? user.emailVerifiedAt.toISOString() : null,
    ownerProfile: user.ownerProfile ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  async register(dto: RegisterDto, meta: SessionMeta) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException('An account with this email address already exists.');
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });

    const rawVerifyToken = randomBytes(32).toString('base64url');
    const verifyExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email: dto.email,
          fullName: dto.fullName,
          phone: dto.phone || null,
          passwordHash,
          role: dto.role === 'OWNER' ? UserRole.OWNER : UserRole.SEEKER,
          status: AccountStatus.PENDING_VERIFICATION,
          ...(dto.role === 'OWNER'
            ? {
                ownerProfile: {
                  create: {
                    whatsappNumber: dto.phone || null,
                  },
                },
              }
            : {}),
        },
        include: { ownerProfile: true },
      });

      await tx.verificationToken.create({
        data: {
          userId: created.id,
          type: VerificationTokenType.EMAIL_VERIFICATION,
          tokenHash: hashOpaqueToken(rawVerifyToken),
          expiresAt: verifyExpiresAt,
        },
      });

      return created;
    });

    const emailResult = await this.emailService.sendVerificationEmail(
      user.email,
      user.fullName,
      rawVerifyToken,
    );
    const session = await this.issueSession(user, meta);

    return {
      session,
      emailDelivery: emailResult,
    };
  }

  async login(dto: LoginDto, meta: SessionMeta): Promise<TokenBundle> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: { ownerProfile: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const passwordValid = await argon2.verify(user.passwordHash, dto.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    if (user.status === AccountStatus.SUSPENDED) {
      throw new ForbiddenException('Your account has been suspended. Contact support for help.');
    }
    if (user.status === AccountStatus.DELETED) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return this.issueSession(user, meta);
  }

  async refresh(rawRefreshToken: string | undefined, meta: SessionMeta): Promise<TokenBundle> {
    if (!rawRefreshToken) {
      throw new UnauthorizedException('Refresh token missing.');
    }

    const tokenHash = hashOpaqueToken(rawRefreshToken);
    const existing = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: {
        user: { include: { ownerProfile: true } },
      },
    });

    if (!existing) {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    // Reuse detection: revoke entire family if an already-revoked token is presented
    if (existing.revokedAt) {
      await this.prisma.refreshToken.updateMany({
        where: { familyId: existing.familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Session invalidated for security. Please sign in again.');
    }

    if (existing.expiresAt <= new Date()) {
      await this.prisma.refreshToken.update({
        where: { id: existing.id },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Session expired. Please sign in again.');
    }

    if (
      existing.user.status === AccountStatus.SUSPENDED ||
      existing.user.status === AccountStatus.DELETED
    ) {
      await this.prisma.refreshToken.updateMany({
        where: { userId: existing.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new ForbiddenException('Account is unavailable.');
    }

    const nextRawToken = randomBytes(48).toString('base64url');
    const nextTokenHash = hashOpaqueToken(nextRawToken);
    const refreshTtlMs = parseDurationMs(
      this.config.get<string>('REFRESH_TOKEN_TTL') || '7d',
      7 * 24 * 60 * 60 * 1000,
    );
    const refreshExpiresAt = new Date(Date.now() + refreshTtlMs);

    await this.prisma.$transaction(async (tx) => {
      const replacement = await tx.refreshToken.create({
        data: {
          userId: existing.userId,
          familyId: existing.familyId,
          tokenHash: nextTokenHash,
          expiresAt: refreshExpiresAt,
          userAgent: meta.userAgent?.slice(0, 300) || null,
          ipAddress: meta.ipAddress?.slice(0, 64) || null,
        },
      });
      await tx.refreshToken.update({
        where: { id: existing.id },
        data: { revokedAt: new Date(), replacedBy: replacement.id },
      });
    });

    const accessToken = await this.signAccessToken(existing.user);
    return {
      accessToken,
      refreshToken: nextRawToken,
      refreshExpiresAt,
      user: mapAuthUser(existing.user),
    };
  }

  async logout(rawRefreshToken?: string): Promise<void> {
    if (!rawRefreshToken) return;
    const tokenHash = hashOpaqueToken(rawRefreshToken);
    const record = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });
    if (record) {
      await this.prisma.refreshToken.updateMany({
        where: { familyId: record.familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
  }

  async verifyEmail(rawToken: string): Promise<{ verified: boolean }> {
    const tokenHash = hashOpaqueToken(rawToken);
    const record = await this.prisma.verificationToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !record ||
      record.type !== VerificationTokenType.EMAIL_VERIFICATION ||
      record.usedAt ||
      record.expiresAt <= new Date()
    ) {
      throw new BadRequestException('Verification link is invalid or has expired.');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.verificationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      });
      await tx.user.update({
        where: { id: record.userId },
        data: {
          emailVerifiedAt: new Date(),
          status:
            record.user.status === AccountStatus.PENDING_VERIFICATION
              ? AccountStatus.ACTIVE
              : record.user.status,
        },
      });
    });

    return { verified: true };
  }

  async resendVerification(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    if (user.emailVerifiedAt) {
      return { alreadyVerified: true, emailDelivery: null };
    }

    const rawToken = randomBytes(32).toString('base64url');
    await this.prisma.verificationToken.create({
      data: {
        userId: user.id,
        type: VerificationTokenType.EMAIL_VERIFICATION,
        tokenHash: hashOpaqueToken(rawToken),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    const emailDelivery = await this.emailService.sendVerificationEmail(
      user.email,
      user.fullName,
      rawToken,
    );
    return { alreadyVerified: false, emailDelivery };
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    // Always return generic success message to prevent email enumeration
    if (!user || user.status === AccountStatus.DELETED) {
      return {
        message: 'If an account matches that email address, password reset instructions have been prepared.',
        emailConfigured: this.emailService.isConfigured(),
      };
    }

    const rawToken = randomBytes(32).toString('base64url');
    await this.prisma.verificationToken.create({
      data: {
        userId: user.id,
        type: VerificationTokenType.PASSWORD_RESET,
        tokenHash: hashOpaqueToken(rawToken),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    const emailResult = await this.emailService.sendPasswordResetEmail(
      user.email,
      user.fullName,
      rawToken,
    );

    return {
      message:
        emailResult.mode === 'dev_console'
          ? 'Development mode: email provider is not configured, so no email was sent. Check API server logs for the reset link.'
          : 'If an account matches that email address, password reset instructions have been sent.',
      emailConfigured: emailResult.mode === 'resend',
    };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<void> {
    const tokenHash = hashOpaqueToken(dto.token);
    const record = await this.prisma.verificationToken.findUnique({ where: { tokenHash } });
    if (
      !record ||
      record.type !== VerificationTokenType.PASSWORD_RESET ||
      record.usedAt ||
      record.expiresAt <= new Date()
    ) {
      throw new BadRequestException('Password reset link is invalid or has expired.');
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });

    await this.prisma.$transaction(async (tx) => {
      await tx.verificationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      });
      await tx.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      });
      await tx.refreshToken.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    });
  }

  private async issueSession(
    user: {
      id: string;
      fullName: string;
      email: string;
      phone: string | null;
      role: UserRole;
      status: AccountStatus;
      emailVerifiedAt: Date | null;
      createdAt: Date;
      ownerProfile?: {
        businessName: string | null;
        whatsappNumber: string | null;
        bio: string | null;
      } | null;
    },
    meta: SessionMeta,
  ): Promise<TokenBundle> {
    const familyId = randomUUID();
    const rawRefreshToken = randomBytes(48).toString('base64url');
    const refreshTtlMs = parseDurationMs(
      this.config.get<string>('REFRESH_TOKEN_TTL') || '7d',
      7 * 24 * 60 * 60 * 1000,
    );
    const refreshExpiresAt = new Date(Date.now() + refreshTtlMs);

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        familyId,
        tokenHash: hashOpaqueToken(rawRefreshToken),
        expiresAt: refreshExpiresAt,
        userAgent: meta.userAgent?.slice(0, 300) || null,
        ipAddress: meta.ipAddress?.slice(0, 64) || null,
      },
    });

    const accessToken = await this.signAccessToken(user);
    return {
      accessToken,
      refreshToken: rawRefreshToken,
      refreshExpiresAt,
      user: mapAuthUser(user),
    };
  }

  private async signAccessToken(user: {
    id: string;
    email: string;
    role: UserRole;
  }): Promise<string> {
    return this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        type: 'access',
      },
      {
        secret: this.config.getOrThrow<string>('AUTH_ACCESS_TOKEN_SECRET'),
        expiresIn: this.config.get<string>('ACCESS_TOKEN_TTL') || '15m',
      },
    );
  }
}
