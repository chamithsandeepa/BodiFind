import { Body, Controller, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import {
  AuthenticatedUser,
  CurrentUser,
  Public,
} from '../../common/decorators/auth.decorators';
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from '../../common/guards/jwt-auth.guard';
import {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  VerifyEmailDto,
} from './auth.dto';
import { AuthService, TokenBundle } from './auth.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('register')
  @ApiOperation({ summary: 'Register a new seeker or property owner account' })
  async register(
    @Body() dto: RegisterDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { session, emailDelivery } = await this.authService.register(dto, {
      userAgent: req.header('user-agent'),
      ipAddress: req.ip,
    });
    this.setAuthCookies(res, session);
    const isMobile = req.header('x-client-type') === 'mobile';

    return {
      success: true,
      data: {
        user: session.user,
        emailVerificationSent: emailDelivery.delivered,
        emailDeliveryMode: emailDelivery.mode,
        ...(isMobile ? { accessToken: session.accessToken, refreshToken: session.refreshToken } : {}),
      },
    };
  }

  @Public()
  @Throttle({ default: { limit: 12, ttl: 60000 } })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in with email and password' })
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const session = await this.authService.login(dto, {
      userAgent: req.header('user-agent'),
      ipAddress: req.ip,
    });
    this.setAuthCookies(res, session);
    const isMobile = req.header('x-client-type') === 'mobile';

    return {
      success: true,
      data: {
        user: session.user,
        ...(isMobile ? { accessToken: session.accessToken, refreshToken: session.refreshToken } : {}),
      },
    };
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate refresh token and issue a fresh access token' })
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const cookies = (req.cookies ?? {}) as Record<string, string | undefined>;
    const headerRefresh = req.header('x-refresh-token');
    const rawRefresh = headerRefresh || cookies[REFRESH_COOKIE_NAME];

    const session = await this.authService.refresh(rawRefresh, {
      userAgent: req.header('user-agent'),
      ipAddress: req.ip,
    });
    this.setAuthCookies(res, session);
    const isMobile = req.header('x-client-type') === 'mobile';

    return {
      success: true,
      data: {
        user: session.user,
        ...(isMobile ? { accessToken: session.accessToken, refreshToken: session.refreshToken } : {}),
      },
    };
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke session family and clear auth cookies' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const cookies = (req.cookies ?? {}) as Record<string, string | undefined>;
    const rawRefresh = req.header('x-refresh-token') || cookies[REFRESH_COOKIE_NAME];
    await this.authService.logout(rawRefresh);
    this.clearAuthCookies(res);
    return { success: true, data: { loggedOut: true } };
  }

  @Public()
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request a password reset email' })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    const result = await this.authService.forgotPassword(dto.email);
    return { success: true, data: result };
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password using a valid one-time token' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.authService.resetPassword(dto);
    return { success: true, data: { reset: true } };
  }

  @Public()
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify account email address using token' })
  async verifyEmail(@Body() dto: VerifyEmailDto) {
    const result = await this.authService.verifyEmail(dto.token);
    return { success: true, data: result };
  }

  @ApiBearerAuth()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend email verification link for signed-in account' })
  async resendVerification(@CurrentUser() user: AuthenticatedUser) {
    const result = await this.authService.resendVerification(user.id);
    return { success: true, data: result };
  }

  private setAuthCookies(res: Response, bundle: TokenBundle): void {
    const isProduction = this.config.get<string>('NODE_ENV') === 'production';
    const secure = this.config.get<boolean>('COOKIE_SECURE') || isProduction;
    const domain = this.config.get<string>('COOKIE_DOMAIN') || undefined;

    res.cookie(ACCESS_COOKIE_NAME, bundle.accessToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60 * 1000,
      ...(domain ? { domain } : {}),
    });

    res.cookie(REFRESH_COOKIE_NAME, bundle.refreshToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      path: '/api/v1/auth',
      expires: bundle.refreshExpiresAt,
      ...(domain ? { domain } : {}),
    });
  }

  private clearAuthCookies(res: Response): void {
    const domain = this.config.get<string>('COOKIE_DOMAIN') || undefined;
    res.clearCookie(ACCESS_COOKIE_NAME, { path: '/', ...(domain ? { domain } : {}) });
    res.clearCookie(REFRESH_COOKIE_NAME, {
      path: '/api/v1/auth',
      ...(domain ? { domain } : {}),
    });
  }
}
