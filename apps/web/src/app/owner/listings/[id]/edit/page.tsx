'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import type { PropertyDetailDto } from '@bodifind/contracts';
import { Alert, Skeleton } from '@bodifind/ui';
import { RoleGuard } from '@/components/role-guard';
import { ListingWizard } from '@/features/owner/listing-wizard';
import { apiFetch } from '@/lib/api';

function EditListingInner() {
  const params = useParams<{ id: string }>();
  const [property, setProperty] = React.useState<PropertyDetailDto | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    apiFetch<PropertyDetailDto>(`/owner/properties/${params.id}`)
      .then((res) => setProperty(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load listing.'))
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <div className="container-page max-w-4xl py-8">
      <Link
        href="/owner/listings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to my listings
      </Link>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">Edit listing</h1>
      <p className="mt-1 mb-6 text-sm text-slate-600">
        Update details, manage photos, or resubmit after moderation feedback.
      </p>

      {error ? <Alert variant="danger">{error}</Alert> : null}
      {loading ? (
        <Skeleton className="h-96 w-full" />
      ) : property ? (
        <ListingWizard initialProperty={property} />
      ) : null}
    </div>
  );
}

export default function EditListingPage() {
  return (
    <RoleGuard allowedRoles={['OWNER']}>
      <EditListingInner />
    </RoleGuard>
  );
}
