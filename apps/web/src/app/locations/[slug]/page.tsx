import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, MapPin } from 'lucide-react';
import type { LocationDto, PropertySummaryDto } from '@bodifind/contracts';
import { Button } from '@bodifind/ui';
import { PropertyCard } from '@/components/property-card';
import { serverPublicFetch } from '@/lib/api';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locRes = await serverPublicFetch<LocationDto>(`/locations/${encodeURIComponent(slug)}`, 300);
  const name = locRes.data?.name || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    title: `Boarding Rooms & Accommodation in ${name}`,
    description: `Browse moderated boarding rooms, student hostels, annexes, and rental rooms in ${name}, Sri Lanka with transparent LKR monthly rent.`,
  };
}

export default async function LocationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [locRes, propRes] = await Promise.all([
    serverPublicFetch<LocationDto>(`/locations/${encodeURIComponent(slug)}`, 120),
    serverPublicFetch<PropertySummaryDto[]>(
      `/properties?location=${encodeURIComponent(slug)}&limit=24`,
      60,
    ),
  ]);

  const location = locRes.data;
  const displayName =
    location?.name || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const properties = propRes.data ?? [];

  return (
    <div className="container-page py-10">
      <Link
        href="/search"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all accommodation
      </Link>

      <div className="mt-4 flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-emerald-700">
            <MapPin className="h-5 w-5" aria-hidden="true" />
            <span className="text-sm font-medium">
              {[location?.districtName, location?.provinceName].filter(Boolean).join(', ') ||
                'Sri Lanka'}
            </span>
          </div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Accommodation in {displayName}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Showing {properties.length} approved, active listing{properties.length === 1 ? '' : 's'}{' '}
            in {displayName}.
          </p>
        </div>

        <Link href={`/search?location=${encodeURIComponent(slug)}`}>
          <Button variant="outline">Refine filters in {displayName}</Button>
        </Link>
      </div>

      {properties.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
          <h2 className="text-base font-semibold text-slate-900">
            No approved listings in {displayName} right now
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Check nearby towns or list your property if you have rooms available in {displayName}.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/search"><Button variant="outline">Explore other cities</Button></Link>
            <Link href="/register?role=OWNER"><Button>List Your Property</Button></Link>
          </div>
        </div>
      )}
    </div>
  );
}
