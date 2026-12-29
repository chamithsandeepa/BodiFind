import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AccountStatus, type UserRole } from '@prisma/client';
import type { Request } from 'express';
import { PrismaService } from '../../database/prisma.service';
import { AuthenticatedUser, IS_PUBLIC_KEY } from '../decorators/auth.decorators';

export const ACCESS_COOKIE_NAME = 'bf_access_token';
export const REFRESH_COOKIE_NAME = 'bf_refresh_token';

export function extractAccessToken(request: Request): string | null {
  const authHeader = request.header('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookieToken = (request.cookies as Record<string, string | undefined> | undefined)?.[
    ACCESS_COOKIE_NAME
  ];
  return cookieToken || null;
}

interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  type: 'access';
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const token = extractAccessToken(request);
    if (!token) {
      throw new UnauthorizedException('Authentication required.');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.config.getOrThrow<string>('AUTH_ACCESS_TOKEN_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired session.');
    }

    if (payload.type !== 'access' || !payload.sub) {
      throw new UnauthorizedException('Invalid token type.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, fullName: true, status: true },
    });

    if (!user || user.status === AccountStatus.DELETED || user.status === AccountStatus.SUSPENDED) {
      throw new UnauthorizedException('Account is unavailable or suspended.');
    }

    request.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };
    return true;
  }
}

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const token = extractAccessToken(request);
    if (!token) return true;

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.config.getOrThrow<string>('AUTH_ACCESS_TOKEN_SECRET'),
      });
      if (payload.type === 'access' && payload.sub) {
        const user = await this.prisma.user.findUnique({
          where: { id: payload.sub },
          select: { id: true, email: true, role: true, fullName: true, status: true },
        });
        if (
          user &&
          user.status !== AccountStatus.DELETED &&
          user.status !== AccountStatus.SUSPENDED
        ) {
          request.user = {
            id: user.id,
            email: user.email,
            role: user.role,
            fullName: user.fullName,
          };
        }
      }
    } catch {
      // Optional auth ignores invalid tokens and treats visitor as anonymous
    }
    return true;
  }
}
