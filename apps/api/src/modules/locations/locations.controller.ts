import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AvailabilityStatus, LocationType, PropertyStatus } from '@prisma/client';
import { PROPERTY_TYPE_LABELS } from '@bodifind/contracts';
import { Public } from '../../common/decorators/auth.decorators';
import { PrismaService } from '../../database/prisma.service';

@ApiTags('Locations')
@Controller()
export class LocationsController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get('locations')
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'type', required: false, enum: LocationType })
  @ApiQuery({ name: 'popular', required: false, type: Boolean })
  @ApiOperation({ summary: 'List Sri Lankan provinces, districts, and cities' })
  async list(
    @Query('q') q?: string,
    @Query('type') type?: LocationType,
    @Query('popular') popular?: string,
  ) {
    const locations = await this.prisma.location.findMany({
      where: {
        ...(type ? { type } : {}),
        ...(popular === 'true' ? { isPopular: true } : {}),
        ...(q?.trim() ? { name: { contains: q.trim(), mode: 'insensitive' } } : {}),
      },
      include: {
        parent: {
          select: {
            name: true,
            parent: { select: { name: true } },
          },
        },
        _count: {
          select: {
            properties: {
              where: {
                status: PropertyStatus.APPROVED,
                availabilityStatus: { in: [AvailabilityStatus.AVAILABLE, AvailabilityStatus.LIMITED] },
                OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
              },
            },
          },
        },
      },
      orderBy: [{ isPopular: 'desc' }, { type: 'asc' }, { name: 'asc' }],
    });

    return {
      success: true,
      data: locations.map((loc) => ({
        id: loc.id,
        name: loc.name,
        slug: loc.slug,
        type: loc.type,
        parentId: loc.parentId,
        districtName: loc.type === LocationType.CITY ? loc.parent?.name : undefined,
        provinceName:
          loc.type === LocationType.CITY
            ? loc.parent?.parent?.name
            : loc.type === LocationType.DISTRICT
              ? loc.parent?.name
              : undefined,
        latitude: loc.latitude,
        longitude: loc.longitude,
        isPopular: loc.isPopular,
        propertyCount: loc._count.properties,
      })),
    };
  }

  @Public()
  @Get('locations/:slug')
  @ApiOperation({ summary: 'Get details for a Sri Lankan location SEO page' })
  async getBySlug(@Param('slug') slug: string) {
    const loc = await this.prisma.location.findUnique({
      where: { slug: slug.toLowerCase() },
      include: {
        parent: {
          select: {
            name: true,
            slug: true,
            parent: { select: { name: true, slug: true } },
          },
        },
        _count: {
          select: {
            properties: {
              where: {
                status: PropertyStatus.APPROVED,
                availabilityStatus: { in: [AvailabilityStatus.AVAILABLE, AvailabilityStatus.LIMITED] },
                OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
              },
            },
          },
        },
      },
    });
    if (!loc) throw new NotFoundException('Location not found.');

    return {
      success: true,
      data: {
        id: loc.id,
        name: loc.name,
        slug: loc.slug,
        type: loc.type,
        parentId: loc.parentId,
        districtName: loc.type === LocationType.CITY ? loc.parent?.name : undefined,
        provinceName:
          loc.type === LocationType.CITY
            ? loc.parent?.parent?.name
            : loc.type === LocationType.DISTRICT
              ? loc.parent?.name
              : undefined,
        latitude: loc.latitude,
        longitude: loc.longitude,
        isPopular: loc.isPopular,
        propertyCount: loc._count.properties,
      },
    };
  }

  @Public()
  @Get('property-types')
  @ApiOperation({ summary: 'List supported accommodation property types' })
  getPropertyTypes() {
    return {
      success: true,
      data: Object.entries(PROPERTY_TYPE_LABELS).map(([value, label]) => ({
        value,
        label,
      })),
    };
  }
}
