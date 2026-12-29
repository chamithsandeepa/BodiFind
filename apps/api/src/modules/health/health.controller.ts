import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/auth.decorators';
import { EmailService } from '../../common/services/email.service';
import { PrismaService } from '../../database/prisma.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Check API, database, PostGIS, and integration readiness' })
  async check() {
    const db = await this.prisma.checkHealth();
    const cloudinaryConfigured = Boolean(
      this.config.get<string>('CLOUDINARY_CLOUD_NAME') &&
        this.config.get<string>('CLOUDINARY_API_KEY') &&
        this.config.get<string>('CLOUDINARY_API_SECRET'),
    );

    return {
      success: true,
      data: {
        status: db.connected ? 'ok' : 'degraded',
        timestamp: new Date().toISOString(),
        database: {
          connected: db.connected,
          postgis: db.postgis,
        },
        integrations: {
          cloudinary: cloudinaryConfigured ? 'configured' : 'missing_credentials',
          email: this.emailService.isConfigured() ? 'configured' : 'dev_console_only',
        },
      },
    };
  }
}
