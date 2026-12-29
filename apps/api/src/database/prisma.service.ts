import { Injectable, OnModuleDestroy, OnModuleInit, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.$connect();
      this.logger.log('Connected to PostgreSQL database.');
    } catch (error) {
      this.logger.error(
        `Initial database connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      if (process.env.NODE_ENV === 'production') {
        throw error;
      }
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }

  async checkHealth(): Promise<{ connected: boolean; postgis: boolean; postgisVersion?: string }> {
    try {
      await this.$queryRaw`SELECT 1`;
      const result = await this.$queryRaw<Array<{ version: string }>>`
        SELECT PostGIS_Version() AS version
      `;
      return {
        connected: true,
        postgis: Boolean(result[0]?.version),
        postgisVersion: result[0]?.version,
      };
    } catch {
      try {
        await this.$queryRaw`SELECT 1`;
        return { connected: true, postgis: false };
      } catch {
        return { connected: false, postgis: false };
      }
    }
  }
}
