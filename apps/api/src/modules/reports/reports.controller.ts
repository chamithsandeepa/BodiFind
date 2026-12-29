import { ApiProperty } from '@nestjs/swagger';
import { Body, Controller, NotFoundException, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { PropertyStatus, ReportReason } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsEnum, IsString, MaxLength, MinLength } from 'class-validator';
import { AuthenticatedUser, CurrentUser, Public } from '../../common/decorators/auth.decorators';
import { OptionalJwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PrismaService } from '../../database/prisma.service';

export class CreateReportDto {
  @ApiProperty({ enum: ReportReason })
  @IsEnum(ReportReason)
  reason: ReportReason;

  @ApiProperty({ example: 'The advertised rent is incorrect and owner asked for extra fees.' })
  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description: string;
}

@ApiTags('Reports')
@Controller('properties')
export class ReportsController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @Post(':id/reports')
  @ApiOperation({ summary: 'Report a suspicious, inaccurate, or unavailable listing' })
  async createReport(
    @Param('id', ParseUUIDPipe) propertyId: string,
    @Body() dto: CreateReportDto,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const property = await this.prisma.property.findFirst({
      where: {
        id: propertyId,
        status: { notIn: [PropertyStatus.DELETED, PropertyStatus.DRAFT] },
      },
      select: { id: true },
    });
    if (!property) {
      throw new NotFoundException('Property not found.');
    }

    const report = await this.prisma.propertyReport.create({
      data: {
        propertyId: property.id,
        reporterId: user?.id ?? null,
        reason: dto.reason,
        description: dto.description,
      },
      select: { id: true, status: true, createdAt: true },
    });

    return {
      success: true,
      data: {
        id: report.id,
        status: report.status,
        createdAt: report.createdAt.toISOString(),
        message: 'Thank you. Our moderation team will review this report shortly.',
      },
    };
  }
}
