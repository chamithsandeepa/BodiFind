import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { getAllowedOrigins } from '../../config/env.validation';
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from './jwt-auth.guard';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Origin verification CSRF defense for state-changing requests authenticated via cookies.
 * Requests using explicit Bearer Authorization headers (e.g. mobile clients) are exempt.
 */
@Injectable()
export class CsrfOriginGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    if (SAFE_METHODS.has(req.method.toUpperCase())) return true;

    const hasBearer = req.header('authorization')?.startsWith('Bearer ');
    if (hasBearer) return true;

    const cookies = (req.cookies ?? {}) as Record<string, string | undefined>;
    const usesCookieAuth = Boolean(cookies[ACCESS_COOKIE_NAME] || cookies[REFRESH_COOKIE_NAME]);
    if (!usesCookieAuth) return true;

    const origin = req.header('origin');
    const referer = req.header('referer');
    const allowedOrigins = getAllowedOrigins(
      this.config.get<string>('WEB_ORIGIN') ?? 'http://localhost:3000',
    );

    const requestOrigin = origin
      ? origin.replace(/\/+$/, '')
      : referer
        ? (() => {
            try {
              return new URL(referer).origin;
            } catch {
              return null;
            }
          })()
        : null;

    if (!requestOrigin || !allowedOrigins.includes(requestOrigin)) {
      throw new ForbiddenException('Request origin validation failed.');
    }
    return true;
  }
}
