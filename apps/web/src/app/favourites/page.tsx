'use client';

import * as React from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import type { PropertySummaryDto } from '@bodifind/contracts';
import { Alert, Button, Skeleton } from '@bodifind/ui';
import { PropertyCard } from '@/components/property-card';
import { RoleGuard } from '@/components/role-guard';
import { apiFetch } from '@/lib/api';

function FavouritesInner() {
  const [items, setItems] = React.useState<PropertySummaryDto[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    apiFetch<PropertySummaryDto[]>('/me/favourites')
      .then((res) => setItems(res.data ?? []))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load saved places.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Saved Places</h1>
      <p className="mt-1 text-sm text-slate-600">
        Accommodation listings you bookmarked to compare and contact later.
      </p>

      {error ? <Alert variant="danger" className="mt-5">{error}</Alert> : null}

      {loading ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-72 w-full" />
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((property) => (
            <PropertyCard key={property.id} property={property} isFavourited />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
          <Heart className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">No saved listings yet</h2>
          <p className="mt-1 text-sm text-slate-600">
            Tap the heart icon on any approved listing to save it here.
          </p>
          <Link href="/search" className="mt-5 inline-block">
            <Button>Browse listings</Button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function FavouritesPage() {
  return (
    <RoleGuard allowedRoles={['SEEKER', 'OWNER', 'ADMIN']}>
      <FavouritesInner />
    </RoleGuard>
  );
}
