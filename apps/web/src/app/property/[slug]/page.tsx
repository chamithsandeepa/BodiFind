import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Bath,
  Car,
  Check,
  Clock,
  Home,
  MapPin,
  ShieldAlert,
  Sofa,
  Users,
  Utensils,
} from 'lucide-react';
import {
  BATHROOM_LABELS,
  formatLkr,
  formatRelativeDate,
  FURNISHING_LABELS,
  GENDER_LABELS,
  MEAL_LABELS,
  PARKING_LABELS,
  PROPERTY_TYPE_LABELS,
  ROOM_TYPE_LABELS,
  type PropertyDetailDto,
  type PropertySummaryDto,
} from '@bodifind/contracts';
import { Badge, Card, CardContent, Separator } from '@bodifind/ui';
import { FavouriteButton } from '@/components/favourite-button';
import { PropertyCard } from '@/components/property-card';
import { AvailabilityBadge } from '@/components/status-badges';
import { ContactActions } from '@/features/properties/contact-actions';
import { PropertyGallery } from '@/features/properties/property-gallery';
import { ReportListingButton } from '@/features/properties/report-dialog';
import { serverPublicFetch } from '@/lib/api';

interface PropertyDetailPayload {
  property: PropertyDetailDto;
  similar: PropertySummaryDto[];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await serverPublicFetch<PropertyDetailPayload>(
    `/properties/${encodeURIComponent(slug)}`,
    60,
  );
  if (!res.data?.property) {
    return { title: 'Listing Not Found' };
  }
  const p = res.data.property;
  return {
    title: `${p.title} — ${formatLkr(p.monthlyRentLkr)}/mo`,
    description: `${PROPERTY_TYPE_LABELS[p.propertyType]} in ${p.location.name}. ${p.description.slice(0, 140)}`,
    openGraph: {
      title: `${p.title} (${formatLkr(p.monthlyRentLkr)}/month)`,
      description: p.publicAddressNote,
      ...(p.coverImage ? { images: [{ url: p.coverImage.secureUrl }] } : {}),
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await serverPublicFetch<PropertyDetailPayload>(
    `/properties/${encodeURIComponent(slug)}`,
    60,
  );

  if (!res.data?.property) {
    notFound();
  }

  const { property, similar } = res.data;

  return (
    <div className="container-page py-8">
      <Link
        href="/search"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to search results
      </Link>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <AvailabilityBadge status={property.availabilityStatus} />
            <Badge variant="neutral">{PROPERTY_TYPE_LABELS[property.propertyType]}</Badge>
            <Badge variant="neutral">{ROOM_TYPE_LABELS[property.roomType]}</Badge>
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {property.title}
          </h1>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
            <MapPin className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>
              {property.publicAddressNote} · {property.location.name}
              {property.location.districtName ? `, ${property.location.districtName}` : ''}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <FavouriteButton
            propertyId={property.id}
            initialSaved={Boolean(property.isFavourited)}
            showLabel
          />
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.65fr_1fr]">
        {/* Left Main Content */}
        <div className="space-y-8">
          <PropertyGallery images={property.images} title={property.title} />

          {/* Quick Spec Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { icon: Users, label: 'Suitable for', value: GENDER_LABELS[property.genderSuitability] },
              { icon: Bath, label: 'Bathroom', value: BATHROOM_LABELS[property.bathroomType] },
              { icon: Sofa, label: 'Furnishing', value: FURNISHING_LABELS[property.furnishing] },
              { icon: Utensils, label: 'Meals', value: MEAL_LABELS[property.meals] },
              { icon: Car, label: 'Parking', value: PARKING_LABELS[property.parking] },
              {
                icon: Home,
                label: 'Available rooms',
                value: `${property.availableRooms} room${property.availableRooms === 1 ? '' : 's'}`,
              },
            ].map((spec) => (
              <div key={spec.label} className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <spec.icon className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  {spec.label}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{spec.value}</p>
              </div>
            ))}
          </div>

          {/* Description */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900">About this accommodation</h2>
            <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {property.description}
            </p>
          </section>

          {/* Facilities */}
          {property.facilities.length > 0 ? (
            <section>
              <h2 className="text-lg font-semibold text-slate-900">Facilities &amp; amenities</h2>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {property.facilities.map((facility) => (
                  <div
                    key={facility.id}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-800"
                  >
                    <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    <span>{facility.name}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* House Rules */}
          {property.houseRules ? (
            <section>
              <h2 className="text-lg font-semibold text-slate-900">House rules</h2>
              <p className="mt-2 whitespace-pre-line rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                {property.houseRules}
              </p>
            </section>
          ) : null}

          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-600">
            <strong>Location privacy:</strong> To protect residents&apos; safety, exact residential
            house numbers are not publicly displayed on BodiFind. Contact the owner directly to
            arrange a viewing and get exact directions.
          </section>
        </div>

        {/* Right Sticky Pricing & Contact Card */}
        <aside className="space-y-4">
          <Card className="sticky top-20">
            <CardContent className="space-y-5 p-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Monthly Rent
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                  {formatLkr(property.monthlyRentLkr)}
                  <span className="text-sm font-normal text-slate-500"> /month</span>
                </p>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Refundable deposit</span>
                  <span className="font-medium text-slate-900">
                    {property.depositLkr !== null
                      ? formatLkr(property.depositLkr)
                      : 'Ask owner'}
                  </span>
                </div>
                {property.minimumStayMonths ? (
                  <div className="flex justify-between">
                    <span className="text-slate-600">Minimum stay</span>
                    <span className="font-medium text-slate-900">
                      {property.minimumStayMonths} month
                      {property.minimumStayMonths === 1 ? '' : 's'}
                    </span>
                  </div>
                ) : null}
                {property.additionalCharges ? (
                  <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                    <strong className="text-slate-800">Additional charges:</strong>{' '}
                    {property.additionalCharges}
                  </div>
                ) : null}
              </div>

              <Separator />

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Listed by
                </p>
                <p className="mt-1 font-semibold text-slate-900">{property.owner.displayName}</p>
                <p className="text-xs text-slate-500">
                  Member since{' '}
                  {new Date(property.owner.memberSince).toLocaleDateString('en-LK', {
                    year: 'numeric',
                    month: 'short',
                  })}
                </p>
              </div>

              <ContactActions
                propertyId={property.id}
                propertySlug={property.slug}
                propertyTitle={property.title}
                phone={property.owner.phone}
                whatsappNumber={property.owner.whatsappNumber}
              />

              <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Confirmed {formatRelativeDate(property.lastConfirmedAt)}
                </span>
                <ReportListingButton propertyId={property.id} />
              </div>

              <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Always visit and inspect the room in person before paying any advance or deposit.
                </span>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Similar Listings */}
      {similar.length > 0 ? (
        <section className="mt-14 border-t border-slate-200 pt-10">
          <h2 className="text-xl font-bold text-slate-900">Similar accommodation</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((item) => (
              <PropertyCard key={item.id} property={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
