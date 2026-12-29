'use client';

import * as React from 'react';
import Link from 'next/link';
import type { AdminOverviewDto } from '@bodifind/contracts';
import { Alert, Button, Card, CardContent, Skeleton } from '@bodifind/ui';
import { RoleGuard } from '@/components/role-guard';
import { AdminNav } from '@/features/admin/admin-nav';
import { apiFetch } from '@/lib/api';

function AdminOverviewInner() {
  const [overview, setOverview] = React.useState<AdminOverviewDto | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    apiFetch<AdminOverviewDto>('/admin/overview')
      .then((res) => setOverview(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load overview.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Admin Moderation</h1>
      <p className="mt-1 mb-6 text-sm text-slate-600">
        Review pending properties, handle reports, manage accounts, and inspect audit logs.
      </p>
      <AdminNav />

      {error ? <Alert variant="danger" className="mb-5">{error}</Alert> : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : overview ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Pending Reviews', value: overview.pendingReviews, accent: true },
              { label: 'Open Reports', value: overview.openReports, accent: overview.openReports > 0 },
              { label: 'Approved Listings', value: overview.approvedListings },
              { label: 'Total Listings', value: overview.totalListings },
              { label: 'Rejected Listings', value: overview.rejectedListings },
              { label: 'Total Users', value: overview.totalUsers },
              { label: 'Property Owners', value: overview.totalOwners },
            ].map((item) => (
              <Card key={item.label} className={item.accent ? 'border-emerald-300 bg-emerald-50/40' : ''}>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-slate-500">{item.label}</p>
                  <p className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
                    {item.value}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/admin/listings?status=PENDING_REVIEW">
              <Button>Review Pending Listings ({overview.pendingReviews})</Button>
            </Link>
            <Link href="/admin/reports">
              <Button variant="outline">Review Reports ({overview.openReports})</Button>
            </Link>
          </div>
        </>
      ) : null}
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <AdminOverviewInner />
    </RoleGuard>
  );
}
