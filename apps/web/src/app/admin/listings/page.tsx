'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { formatLkr, type PropertySummaryDto } from '@bodifind/contracts';
import { Alert, Badge, Button, Card, CardContent, Input, Select, Skeleton } from '@bodifind/ui';
import { RoleGuard } from '@/components/role-guard';
import { PropertyStatusBadge } from '@/components/status-badges';
import { AdminNav } from '@/features/admin/admin-nav';
import { apiFetch } from '@/lib/api';

interface AdminPropertyRow extends PropertySummaryDto {
  owner: { id: string; fullName: string; email: string };
  reportCount: number;
}

function AdminListingsInner() {
  const sp = useSearchParams();
  const [status, setStatus] = React.useState(sp.get('status') || 'PENDING_REVIEW');
  const [q, setQ] = React.useState('');
  const [items, setItems] = React.useState<AdminPropertyRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (q.trim()) params.set('q', q.trim());

    apiFetch<AdminPropertyRow[]>(`/admin/properties?${params.toString()}`)
      .then((res) => setItems(res.data ?? []))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load listings.'))
      .finally(() => setLoading(false));
  }, [status, q]);

  React.useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Listing Moderation Queue</h1>
      <p className="mt-1 mb-6 text-sm text-slate-600">Inspect, approve, reject, or suspend listings.</p>
      <AdminNav />

      <div className="mb-5 flex flex-wrap gap-3">
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-48">
          <option value="">All statuses</option>
          <option value="PENDING_REVIEW">Pending Review</option>
          <option value="CHANGES_REQUESTED">Changes Requested</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="DRAFT">Draft</option>
        </Select>
        <Input
          placeholder="Search title, slug, or owner email..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
        />
      </div>

      {error ? <Alert variant="danger" className="mb-4">{error}</Alert> : null}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-slate-600">
            No listings match the selected moderation filter.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <PropertyStatusBadge status={item.status} />
                    {item.reportCount > 0 ? (
                      <Badge variant="danger">{item.reportCount} report(s)</Badge>
                    ) : null}
                    <span className="text-xs text-slate-500">
                      {item.location.name} · {formatLkr(item.monthlyRentLkr)}/mo
                    </span>
                  </div>
                  <p className="font-semibold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">
                    Owner: {item.owner.fullName} ({item.owner.email})
                  </p>
                </div>
                <Link href={`/admin/listings/${item.id}`}>
                  <Button size="sm">Inspect</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminListingsPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <React.Suspense fallback={<div className="container-page py-12"><Skeleton className="h-40 w-full" /></div>}>
        <AdminListingsInner />
      </React.Suspense>
    </RoleGuard>
  );
}
