import { Injectable } from '@nestjs/common';
import { AvailabilityStatus, Prisma, PropertyStatus } from '@prisma/client';
import {
  mapPropertySummary,
  propertySummaryInclude,
} from '../../common/services/property-mapper';
import { PrismaService } from '../../database/prisma.service';
import { SpatialPropertiesRepository } from '../../database/spatial-properties.repository';
import type { SearchPropertiesDto } from './search.dto';

@Injectable()
export class SearchService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly spatialRepo: SpatialPropertiesRepository,
  ) {}

  async searchProperties(query: SearchPropertiesDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const skip = (page - 1) * limit;

    const allowedAvailability: AvailabilityStatus[] =
      query.availabilityStatus &&
      (query.availabilityStatus === AvailabilityStatus.AVAILABLE ||
        query.availabilityStatus === AvailabilityStatus.LIMITED)
        ? [query.availabilityStatus]
        : [AvailabilityStatus.AVAILABLE, AvailabilityStatus.LIMITED];

    const andConditions: Prisma.PropertyWhereInput[] = [
      { status: PropertyStatus.APPROVED },
      { availabilityStatus: { in: allowedAvailability } },
      { OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] },
    ];

    if (query.q) {
      andConditions.push({
        OR: [
          { title: { contains: query.q, mode: 'insensitive' } },
          { description: { contains: query.q, mode: 'insensitive' } },
          { publicAddressNote: { contains: query.q, mode: 'insensitive' } },
          { location: { name: { contains: query.q, mode: 'insensitive' } } },
        ],
      });
    }

    if (query.locationId) {
      const ids = await this.expandLocationIds(query.locationId);
      andConditions.push({ locationId: { in: ids } });
    } else if (query.location) {
      const slugOrName = query.location.toLowerCase();
      andConditions.push({
        OR: [
          { location: { slug: slugOrName } },
          { location: { name: { contains: query.location, mode: 'insensitive' } } },
          { location: { parent: { slug: slugOrName } } },
          { location: { parent: { name: { contains: query.location, mode: 'insensitive' } } } },
          { location: { parent: { parent: { slug: slugOrName } } } },
        ],
      });
    }

    if (query.propertyType) {
      andConditions.push({ propertyType: query.propertyType });
    }
    if (query.roomType) {
      andConditions.push({ roomType: query.roomType });
    }
    if (query.genderSuitability) {
      andConditions.push({ genderSuitability: query.genderSuitability });
    }
    if (query.minRent !== undefined) {
      andConditions.push({ monthlyRentLkr: { gte: query.minRent } });
    }
    if (query.maxRent !== undefined) {
      andConditions.push({ monthlyRentLkr: { lte: query.maxRent } });
    }

    if (query.facilities) {
      const slugs = query.facilities
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 15);
      for (const slug of slugs) {
        andConditions.push({
          facilities: {
            some: {
              facility: { slug },
            },
          },
        });
      }
    }

    const distanceMap = new Map<string, number>();
    let spatialOrderIds: string[] | null = null;

    if (query.lat !== undefined && query.lng !== undefined) {
      const rows = await this.spatialRepo.findPublicPropertyIdsWithinRadius(
        query.lat,
        query.lng,
        query.radiusKm ?? 10,
      );
      spatialOrderIds = rows.map((r) => r.id);
      for (const row of rows) {
        distanceMap.set(row.id, Number(row.distance_km));
      }
      if (spatialOrderIds.length === 0) {
        return {
          items: [],
          meta: { page, limit, total: 0, totalPages: 0 },
        };
      }
      andConditions.push({ id: { in: spatialOrderIds } });
    }

    const where: Prisma.PropertyWhereInput = { AND: andConditions };

    let orderBy: Prisma.PropertyOrderByWithRelationInput[] = [
      { isFeatured: 'desc' },
      { publishedAt: 'desc' },
      { createdAt: 'desc' },
    ];
    if (query.sort === 'price_asc') {
      orderBy = [{ monthlyRentLkr: 'asc' }, { publishedAt: 'desc' }];
    } else if (query.sort === 'price_desc') {
      orderBy = [{ monthlyRentLkr: 'desc' }, { publishedAt: 'desc' }];
    }

    const [total, rawItems] = await Promise.all([
      this.prisma.property.count({ where }),
      this.prisma.property.findMany({
        where,
        include: propertySummaryInclude,
        orderBy,
        ...(query.sort === 'distance' && spatialOrderIds ? {} : { skip, take: limit }),
      }),
    ]);

    let items = rawItems.map((p) =>
      mapPropertySummary(p, distanceMap.has(p.id) ? distanceMap.get(p.id)! : undefined),
    );

    if (query.sort === 'distance' && spatialOrderIds) {
      items.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
      items = items.slice(skip, skip + limit);
    }

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
      },
    };
  }

  private async expandLocationIds(locationId: string): Promise<string[]> {
    const loc = await this.prisma.location.findUnique({
      where: { id: locationId },
      include: {
        children: {
          include: {
            children: { select: { id: true } },
          },
        },
      },
    });
    if (!loc) return [locationId];
    const ids = [loc.id];
    for (const child of loc.children) {
      ids.push(child.id);
      for (const grandChild of child.children) {
        ids.push(grandChild.id);
      }
    }
    return ids;
  }
}
