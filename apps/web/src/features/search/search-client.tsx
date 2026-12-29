'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  AVAILABILITY_LABELS,
  GENDER_LABELS,
  PROPERTY_TYPE_LABELS,
  ROOM_TYPE_LABELS,
  type AvailabilityStatus,
  type FacilityDto,
  type GenderSuitability,
  type PropertySummaryDto,
  type PropertyType,
  type RoomType,
} from '@bodifind/contracts';
import { Alert, Button, Input, Label, Select, Skeleton } from '@bodifind/ui';
import { PropertyCard } from '@/components/property-card';
import { apiFetch } from '@/lib/api';

interface FilterState {
  q: string;
  location: string;
  propertyType: string;
  roomType: string;
  genderSuitability: string;
  availabilityStatus: string;
  minRent: string;
  maxRent: string;
  facilities: string[];
  sort: string;
  page: number;
}

function readFiltersFromParams(sp: URLSearchParams): FilterState {
  const facilitiesRaw = sp.get('facilities') || '';
  return {
    q: sp.get('q') || '',
    location: sp.get('location') || '',
    propertyType: sp.get('propertyType') || '',
    roomType: sp.get('roomType') || '',
    genderSuitability: sp.get('genderSuitability') || '',
    availabilityStatus: sp.get('availabilityStatus') || '',
    minRent: sp.get('minRent') || '',
    maxRent: sp.get('maxRent') || '',
    facilities: facilitiesRaw ? facilitiesRaw.split(',').filter(Boolean) : [],
    sort: sp.get('sort') || 'newest',
    page: Math.max(1, Number(sp.get('page') || 1) || 1),
  };
}

export function SearchPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filters, setFilters] = React.useState<FilterState>(() =>
    readFiltersFromParams(new URLSearchParams(searchParams.toString())),
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const [facilitiesList, setFacilitiesList] = React.useState<FacilityDto[]>([]);
  const [results, setResults] = React.useState<PropertySummaryDto[]>([]);
  const [meta, setMeta] = React.useState({ page: 1, limit: 12, total: 0, totalPages: 0 });
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Sync URL query changes -> local filter state
  React.useEffect(() => {
    setFilters(readFiltersFromParams(new URLSearchParams(searchParams.toString())));
  }, [searchParams]);

  // Fetch available facilities once
  React.useEffect(() => {
    apiFetch<FacilityDto[]>('/facilities')
      .then((res) => setFacilitiesList(res.data ?? []))
      .catch(() => setFacilitiesList([]));
  }, []);

  // Fetch properties whenever searchParams changes
  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const qs = new URLSearchParams(searchParams.toString());
    if (!qs.has('limit')) qs.set('limit', '12');

    apiFetch<PropertySummaryDto[]>(`/properties?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setResults(res.data ?? []);
        if (res.meta) setMeta(res.meta);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load accommodation listings.');
        setResults([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchParams]);

  const applyFilters = (next: FilterState) => {
    const params = new URLSearchParams();
    if (next.q.trim()) params.set('q', next.q.trim());
    if (next.location.trim()) params.set('location', next.location.trim());
    if (next.propertyType) params.set('propertyType', next.propertyType);
    if (next.roomType) params.set('roomType', next.roomType);
    if (next.genderSuitability) params.set('genderSuitability', next.genderSuitability);
    if (next.availabilityStatus) params.set('availabilityStatus', next.availabilityStatus);
    if (next.minRent) params.set('minRent', next.minRent);
    if (next.maxRent) params.set('maxRent', next.maxRent);
    if (next.facilities.length > 0) params.set('facilities', next.facilities.join(','));
    if (next.sort && next.sort !== 'newest') params.set('sort', next.sort);
    if (next.page > 1) params.set('page', String(next.page));

    const query = params.toString();
    router.push(`/search${query ? `?${query}` : ''}`);
    setMobileFiltersOpen(false);
  };

  const clearFilters = () => {
    router.push('/search');
    setMobileFiltersOpen(false);
  };

  const toggleFacility = (slug: string) => {
    setFilters((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(slug)
        ? prev.facilities.filter((s) => s !== slug)
        : [...prev.facilities, slug],
    }));
  };

  const activeFilterCount =
    (filters.location ? 1 : 0) +
    (filters.propertyType ? 1 : 0) +
    (filters.roomType ? 1 : 0) +
    (filters.genderSuitability ? 1 : 0) +
    (filters.availabilityStatus ? 1 : 0) +
    (filters.minRent ? 1 : 0) +
    (filters.maxRent ? 1 : 0) +
    filters.facilities.length;

  const filterPanel = (
    <div className="space-y-5">
      <div>
        <Label htmlFor="filter-q">Keyword</Label>
        <Input
          id="filter-q"
          className="mt-1.5"
          placeholder="e.g. near university, AC"
          value={filters.q}
          onChange={(e) => setFilters((p) => ({ ...p, q: e.target.value, page: 1 }))}
        />
      </div>

      <div>
        <Label htmlFor="filter-location">Location</Label>
        <Input
          id="filter-location"
          className="mt-1.5"
          placeholder="e.g. Kelaniya, Nugegoda"
          value={filters.location}
          onChange={(e) => setFilters((p) => ({ ...p, location: e.target.value, page: 1 }))}
        />
      </div>

      <div>
        <Label htmlFor="filter-type">Property type</Label>
        <Select
          id="filter-type"
          className="mt-1.5"
          value={filters.propertyType}
          onChange={(e) => setFilters((p) => ({ ...p, propertyType: e.target.value, page: 1 }))}
        >
          <option value="">Any type</option>
          {(Object.entries(PROPERTY_TYPE_LABELS) as Array<[PropertyType, string]>).map(
            ([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ),
          )}
        </Select>
      </div>

      <div>
        <Label htmlFor="filter-room">Room type</Label>
        <Select
          id="filter-room"
          className="mt-1.5"
          value={filters.roomType}
          onChange={(e) => setFilters((p) => ({ ...p, roomType: e.target.value, page: 1 }))}
        >
          <option value="">Any room type</option>
          {(Object.entries(ROOM_TYPE_LABELS) as Array<[RoomType, string]>).map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <Label htmlFor="filter-min-rent">Min rent (LKR)</Label>
          <Input
            id="filter-min-rent"
            type="number"
            min={0}
            step={1000}
            className="mt-1.5"
            placeholder="0"
            value={filters.minRent}
            onChange={(e) => setFilters((p) => ({ ...p, minRent: e.target.value, page: 1 }))}
          />
        </div>
        <div>
          <Label htmlFor="filter-max-rent">Max rent (LKR)</Label>
          <Input
            id="filter-max-rent"
            type="number"
            min={1000}
            step={1000}
            className="mt-1.5"
            placeholder="Any"
            value={filters.maxRent}
            onChange={(e) => setFilters((p) => ({ ...p, maxRent: e.target.value, page: 1 }))}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="filter-gender">Suitable for</Label>
        <Select
          id="filter-gender"
          className="mt-1.5"
          value={filters.genderSuitability}
          onChange={(e) =>
            setFilters((p) => ({ ...p, genderSuitability: e.target.value, page: 1 }))
          }
        >
          <option value="">Anyone</option>
          {(Object.entries(GENDER_LABELS) as Array<[GenderSuitability, string]>).map(
            ([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ),
          )}
        </Select>
      </div>

      <div>
        <Label htmlFor="filter-availability">Availability</Label>
        <Select
          id="filter-availability"
          className="mt-1.5"
          value={filters.availabilityStatus}
          onChange={(e) =>
            setFilters((p) => ({ ...p, availabilityStatus: e.target.value, page: 1 }))
          }
        >
          <option value="">Available &amp; Limited</option>
          {(['AVAILABLE', 'LIMITED'] as AvailabilityStatus[]).map((v) => (
            <option key={v} value={v}>
              {AVAILABILITY_LABELS[v]}
            </option>
          ))}
        </Select>
      </div>

      {facilitiesList.length > 0 ? (
        <div>
          <Label>Facilities</Label>
          <div className="mt-2 max-h-56 space-y-2 overflow-y-auto pr-1">
            {facilitiesList.map((f) => (
              <label key={f.id} className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  checked={filters.facilities.includes(f.slug)}
                  onChange={() => toggleFacility(f.slug)}
                />
                <span>{f.name}</span>
              </label>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex gap-2 pt-2">
        <Button className="flex-1" onClick={() => applyFilters({ ...filters, page: 1 })}>
          Apply filters
        </Button>
        <Button variant="outline" onClick={clearFilters}>
          Clear
        </Button>
      </div>
    </div>
  );

  return (
    <div className="container-page py-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Browse Accommodation
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {loading
              ? 'Searching approved listings...'
              : `${meta.total} approved listing${meta.total === 1 ? '' : 's'} found`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            className="lg:hidden"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </Button>

          <div className="flex items-center gap-2">
            <Label htmlFor="sort-select" className="text-xs text-slate-500">
              Sort
            </Label>
            <Select
              id="sort-select"
              value={filters.sort}
              onChange={(e) => {
                const next = { ...filters, sort: e.target.value, page: 1 };
                setFilters(next);
                applyFilters(next);
              }}
              className="h-10 w-44"
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Lowest rent first</option>
              <option value="price_desc">Highest rent first</option>
            </Select>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block" aria-label="Search filters">
          <div className="sticky top-20 rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Filter className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Filters
              </h2>
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-medium text-emerald-700 hover:underline"
                >
                  Clear all
                </button>
              ) : null}
            </div>
            {filterPanel}
          </div>
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Filter accommodation">
            <div
              className="fixed inset-0 bg-slate-900/40"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <div className="relative ml-auto flex h-full w-full max-w-sm flex-col bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <h2 className="text-base font-semibold text-slate-900">Filters</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">{filterPanel}</div>
            </div>
          </div>
        ) : null}

        {/* Results */}
        <div>
          {error ? (
            <Alert variant="danger" className="mb-6">
              <div>
                <strong>Unable to load listings.</strong> {error}
              </div>
            </Alert>
          ) : null}

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <Skeleton className="aspect-[16/10] w-full rounded-none" />
                  <div className="space-y-2.5 p-4">
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-3.5 w-2/3" />
                    <Skeleton className="h-3.5 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : results.length > 0 ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>

              {meta.totalPages > 1 ? (
                <nav
                  className="mt-10 flex items-center justify-center gap-2"
                  aria-label="Pagination"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={meta.page <= 1}
                    onClick={() => applyFilters({ ...filters, page: meta.page - 1 })}
                  >
                    Previous
                  </Button>
                  <span className="px-3 text-sm text-slate-600">
                    Page {meta.page} of {meta.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={meta.page >= meta.totalPages}
                    onClick={() => applyFilters({ ...filters, page: meta.page + 1 })}
                  >
                    Next
                  </Button>
                </nav>
              ) : null}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
              <Search className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-slate-900">
                No matching listings found
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                Try broadening your location, adjusting your monthly budget range, or clearing some
                filters.
              </p>
              {activeFilterCount > 0 || filters.q ? (
                <Button variant="outline" className="mt-5" onClick={clearFilters}>
                  Clear all filters
                </Button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
