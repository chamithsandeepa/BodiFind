import { ImageStatus } from '@prisma/client';
import type { PropertyDetailDto, PropertySummaryDto } from '@bodifind/contracts';

export const propertySummaryInclude = {
  location: {
    select: {
      id: true,
      name: true,
      slug: true,
      parent: {
        select: {
          name: true,
          parent: {
            select: { name: true },
          },
        },
      },
    },
  },
  images: {
    where: { status: ImageStatus.ACTIVE },
    orderBy: [{ isCover: 'desc' as const }, { sortOrder: 'asc' as const }],
    select: {
      id: true,
      secureUrl: true,
      publicId: true,
      width: true,
      height: true,
      format: true,
      isCover: true,
      sortOrder: true,
      status: true,
      altText: true,
    },
  },
  facilities: {
    include: {
      facility: {
        select: { id: true, name: true, slug: true, icon: true },
      },
    },
  },
};

export const propertyDetailInclude = {
  ...propertySummaryInclude,
  owner: {
    select: {
      id: true,
      fullName: true,
      phone: true,
      createdAt: true,
      ownerProfile: {
        select: {
          businessName: true,
          whatsappNumber: true,
        },
      },
    },
  },
  _count: {
    select: {
      contactEvents: true,
    },
  },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapPropertySummary(p: any, distanceKm?: number | null): PropertySummaryDto {
  const cover = p.images?.find((img: { isCover: boolean }) => img.isCover) ?? p.images?.[0] ?? null;
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    propertyType: p.propertyType,
    roomType: p.roomType,
    monthlyRentLkr: p.monthlyRentLkr,
    depositLkr: p.depositLkr ?? null,
    genderSuitability: p.genderSuitability,
    availabilityStatus: p.availabilityStatus,
    availableRooms: p.availableRooms,
    lastConfirmedAt: p.lastConfirmedAt.toISOString(),
    status: p.status,
    publicAddressNote: p.publicAddressNote,
    location: {
      id: p.location.id,
      name: p.location.name,
      slug: p.location.slug,
      districtName: p.location.parent?.name,
      provinceName: p.location.parent?.parent?.name,
    },
    coverImage: cover
      ? {
          secureUrl: cover.secureUrl,
          altText: cover.altText ?? p.title,
        }
      : null,
    imageCount: p.images?.length ?? 0,
    facilities: (p.facilities ?? []).map(
      (pf: { facility: { id: string; name: string; slug: string; icon: string } }) => ({
        id: pf.facility.id,
        name: pf.facility.name,
        slug: pf.facility.slug,
        icon: pf.facility.icon,
      }),
    ),
    ...(distanceKm !== undefined ? { distanceKm } : {}),
    createdAt: p.createdAt.toISOString(),
    publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
  };
}

export function mapPropertyDetail(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  p: any,
  options: { includeOwnerMetrics?: boolean; isFavourited?: boolean; includeModeration?: boolean } = {},
): PropertyDetailDto {
  const summary = mapPropertySummary(p);
  return {
    ...summary,
    description: p.description,
    additionalCharges: p.additionalCharges ?? null,
    bathroomType: p.bathroomType,
    furnishing: p.furnishing,
    meals: p.meals,
    parking: p.parking,
    minimumStayMonths: p.minimumStayMonths ?? null,
    houseRules: p.houseRules ?? null,
    latitude: p.latitude ?? null,
    longitude: p.longitude ?? null,
    images: p.images ?? [],
    owner: {
      id: p.owner.id,
      displayName: p.owner.ownerProfile?.businessName || p.owner.fullName,
      businessName: p.owner.ownerProfile?.businessName ?? null,
      phone: p.contactPhone || p.owner.phone || null,
      whatsappNumber: p.whatsappNumber || p.owner.ownerProfile?.whatsappNumber || p.owner.phone || null,
      memberSince: p.owner.createdAt.toISOString(),
    },
    expiresAt: p.expiresAt ? p.expiresAt.toISOString() : null,
    ...(options.includeModeration ? { moderationNote: p.moderationNote ?? null } : {}),
    ...(options.includeOwnerMetrics
      ? {
          contactClickCount: p._count?.contactEvents ?? 0,
          viewCount: p.viewCount ?? 0,
        }
      : {}),
    ...(options.isFavourited !== undefined ? { isFavourited: options.isFavourited } : {}),
  };
}

export function getPublicEligiblePropertyWhere(): Record<string, unknown> {
  return {
    status: 'APPROVED',
    availabilityStatus: { in: ['AVAILABLE', 'LIMITED'] },
    OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
  };
}
