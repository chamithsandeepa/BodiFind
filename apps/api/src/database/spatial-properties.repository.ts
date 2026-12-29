import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';

export interface SpatialSearchRow {
  id: string;
  distance_km: number;
}

/**
 * Dedicated parameterized SQL repository for PostGIS spatial operations.
 * All dynamic values flow through Prisma.sql tagged templates — never string interpolation.
 */
@Injectable()
export class SpatialPropertiesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async setPropertyPoint(
    propertyId: string,
    latitude: number | null | undefined,
    longitude: number | null | undefined,
  ): Promise<void> {
    if (
      latitude === null ||
      latitude === undefined ||
      longitude === null ||
      longitude === undefined
    ) {
      await this.prisma.$executeRaw`
        UPDATE "properties"
        SET "location_point" = NULL
        WHERE "id" = ${propertyId}::uuid
      `;
      return;
    }

    await this.prisma.$executeRaw`
      UPDATE "properties"
      SET "location_point" = ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography
      WHERE "id" = ${propertyId}::uuid
    `;
  }

  /**
   * Returns eligible public property IDs within `radiusKm` meters of (lat, lng),
   * sorted by ascending distance.
   */
  async findPublicPropertyIdsWithinRadius(
    latitude: number,
    longitude: number,
    radiusKm: number,
    limit = 200,
  ): Promise<SpatialSearchRow[]> {
    const radiusMeters = Math.min(Math.max(radiusKm, 1), 50) * 1000;
    const safeLimit = Math.min(Math.max(limit, 1), 500);

    return this.prisma.$queryRaw<SpatialSearchRow[]>(Prisma.sql`
      SELECT
        p."id"::text AS id,
        ROUND((ST_Distance(
          p."location_point",
          ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography
        ) / 1000.0)::numeric, 2)::float AS distance_km
      FROM "properties" p
      WHERE p."location_point" IS NOT NULL
        AND p."status" = 'APPROVED'
        AND p."availability_status" IN ('AVAILABLE', 'LIMITED')
        AND (p."expires_at" IS NULL OR p."expires_at" > NOW())
        AND ST_DWithin(
          p."location_point",
          ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography,
          ${radiusMeters}
        )
      ORDER BY distance_km ASC
      LIMIT ${safeLimit}
    `);
  }
}
