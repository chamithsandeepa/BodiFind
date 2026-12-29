import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { SpatialPropertiesRepository } from './spatial-properties.repository';

@Global()
@Module({
  providers: [PrismaService, SpatialPropertiesRepository],
  exports: [PrismaService, SpatialPropertiesRepository],
})
export class DatabaseModule {}
