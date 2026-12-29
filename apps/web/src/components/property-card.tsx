import Link from 'next/link';
import { Building2, Clock, MapPin, Users } from 'lucide-react';
import {
  formatLkr,
  formatRelativeDate,
  GENDER_LABELS,
  optimizeCloudinaryUrl,
  PROPERTY_TYPE_LABELS,
  ROOM_TYPE_LABELS,
  type PropertySummaryDto,
} from '@bodifind/contracts';
import { Badge } from '@bodifind/ui';
import { AvailabilityBadge } from './status-badges';
import { FavouriteButton } from './favourite-button';

export function PropertyCard({
  property,
  isFavourited = false,
}: {
  property: PropertySummaryDto;
  isFavourited?: boolean;
}) {
  const imageUrl = property.coverImage
    ? optimizeCloudinaryUrl(property.coverImage.secureUrl, 640, 420)
    : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white transition-all duration-200 hover:border-emerald-300 hover:shadow-[0_6px_16px_-4px_rgba(15,23,42,0.08)]">
      <Link href={`/property/${property.slug}`} className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={property.coverImage?.altText || property.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-emerald-50/70 text-emerald-700/70">
            <Building2 className="h-8 w-8" aria-hidden="true" />
            <span className="text-xs font-medium">No photos uploaded yet</span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <AvailabilityBadge status={property.availabilityStatus} />
        </div>
        <div className="absolute right-3 top-3">
          <FavouriteButton propertyId={property.id} initialSaved={isFavourited} />
        </div>
        {property.imageCount > 1 ? (
          <span className="absolute bottom-2.5 right-2.5 rounded-md bg-slate-900/75 px-2 py-0.5 text-[11px] font-medium text-white">
            {property.imageCount} photos
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-lg font-bold tracking-tight text-slate-900">
            {formatLkr(property.monthlyRentLkr)}
            <span className="text-xs font-normal text-slate-500"> /month</span>
          </p>
          <Badge variant="neutral" className="text-[11px]">
            {ROOM_TYPE_LABELS[property.roomType]}
          </Badge>
        </div>

        <Link
          href={`/property/${property.slug}`}
          className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-slate-900 group-hover:text-emerald-700"
        >
          {property.title}
        </Link>

        <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-600">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span className="truncate">
            {property.location.name}
            {property.location.districtName ? `, ${property.location.districtName}` : ''}
            {property.distanceKm !== undefined && property.distanceKm !== null
              ? ` · ${property.distanceKm} km away`
              : ''}
          </span>
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium">
            {PROPERTY_TYPE_LABELS[property.propertyType]}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium">
            <Users className="h-3 w-3" aria-hidden="true" />
            {GENDER_LABELS[property.genderSuitability]}
          </span>
        </div>

        {property.facilities.length > 0 ? (
          <p className="mt-2.5 line-clamp-1 text-xs text-slate-500">
            {property.facilities
              .slice(0, 3)
              .map((f) => f.name)
              .join(' · ')}
            {property.facilities.length > 3 ? ` +${property.facilities.length - 3} more` : ''}
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden="true" />
            Confirmed {formatRelativeDate(property.lastConfirmedAt)}
          </span>
          <span>
            {property.availableRooms} room{property.availableRooms === 1 ? '' : 's'}
          </span>
        </div>
      </div>
    </article>
  );
}
