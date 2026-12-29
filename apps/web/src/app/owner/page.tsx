'use client';

import * as React from 'react';
import Link from 'next/link';
import { Building2, MousePointerClick, PlusCircle } from 'lucide-react';
import type { OwnerDashboardSummaryDto } from '@bodifind/contracts';
import { Alert, Button, Card, CardContent, Skeleton } from '@bodifind/ui';
import { RoleGuard } from '@/components/role-guard';
import { apiFetch } from '@/lib/api';

function OwnerDashboardInner() {
  const [summary, setSummary] = React.useState<OwnerDashboardSummaryDto | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    apiFetch<OwnerDashboardSummaryDto>('/owner/properties/summary')
      .then((res) => setSummary(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  const stats = summary
    ? [
        { label: 'Total Listings', value: summary.totalListings },
        { label: 'Approved & Live', value: summary.approvedListings },
        { label: 'Pending Review', value: summary.pendingListings },
        { label: 'Changes Requested', value: summary.changesRequestedListings },
        { label: 'Rejected', value: summary.rejectedListings },
        { label: 'Paused', value: summary.pausedListings },
        { label: 'Rented', value: summary.rentedListings },
        { label: 'Contact Clicks', value: summary.totalContactClicks },
      ]
    : [];

  return (
    <div className="container-page py-10">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Owner Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track moderation status, room availability, and seeker inquiry clicks.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/owner/listings">
            <Button variant="outline">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              Manage Listings
            </Button>
          </Link>
          <Link href="/owner/listings/new">
            <Button>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              New Listing
            </Button>
          </Link>
        </div>
      </div>

      {error ? <Alert variant="danger" className="mt-6">{error}</Alert> : null}

      {loading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                <p className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
                  {stat.value}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="mt-8">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <MousePointerClick className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">Keep listings fresh for better trust</h2>
              <p className="mt-1 text-sm text-slate-600">
                Confirm room availability regularly, pause rooms that are full, and respond to
                moderation feedback promptly.
              </p>
            </div>
          </div>
          <Link href="/owner/listings">
            <Button variant="secondary">Open my listings</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

export default function OwnerDashboardPage() {
  return (
    <RoleGuard allowedRoles={['OWNER']}>
      <OwnerDashboardInner />
    </RoleGuard>
  );
}
