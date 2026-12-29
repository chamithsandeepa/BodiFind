'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  formatLkr,
  PROPERTY_TYPE_LABELS,
  ROOM_TYPE_LABELS,
  type PropertyDetailDto,
  type StatusHistoryDto,
} from '@bodifind/contracts';
import { Alert, Badge, Button, Card, CardContent, Label, Skeleton, Textarea } from '@bodifind/ui';
import { RoleGuard } from '@/components/role-guard';
import { PropertyStatusBadge } from '@/components/status-badges';
import { AdminNav } from '@/features/admin/admin-nav';
import { apiFetch } from '@/lib/api';

interface AdminDetailPayload extends PropertyDetailDto {
  ownerAccount: { id: string; fullName: string; email: string; status: string };
  statusHistory: StatusHistoryDto[];
  reports: Array<{
    id: string;
    reason: string;
    description: string;
    status: string;
    createdAt: string;
    reporter: { fullName: string; email: string } | null;
  }>;
}

function AdminListingDetailInner() {
  const params = useParams<{ id: string }>();
  const [data, setData] = React.useState<AdminDetailPayload | null>(null);
  const [reason, setReason] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const load = React.useCallback(() => {
    setLoading(true);
    apiFetch<AdminDetailPayload>(`/admin/properties/${params.id}`)
      .then((res) => setData(res.data))
      .catch((err) => setNotice({ type: 'danger', text: err instanceof Error ? err.message : 'Unable to load listing.' }))
      .finally(() => setLoading(false));
  }, [params.id]);

  React.useEffect(() => {
    load();
  }, [load]);

  const act = async (action: 'approve' | 'reject' | 'request-changes' | 'suspend' | 'archive') => {
    setNotice(null);
    if (action !== 'approve' && reason.trim().length < 10) {
      setNotice({ type: 'danger', text: 'Please enter a reason of at least 10 characters.' });
      return;
    }
    setBusy(true);
    try {
      await apiFetch(`/admin/properties/${params.id}/${action}`, {
        method: 'POST',
        body: JSON.stringify({ reason: reason.trim() || undefined }),
      });
      setNotice({ type: 'success', text: `Listing action "${action}" completed and logged.` });
      setReason('');
      load();
    } catch (err) {
      setNotice({ type: 'danger', text: err instanceof Error ? err.message : 'Moderation action failed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page py-10">
      <AdminNav />
      <Link
        href="/admin/listings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to moderation queue
      </Link>

      {notice ? <Alert variant={notice.type} className="mt-4">{notice.text}</Alert> : null}

      {loading ? (
        <Skeleton className="mt-5 h-96 w-full" />
      ) : data ? (
        <div className="mt-5 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-5">
            <Card>
              <CardContent className="space-y-4 p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <PropertyStatusBadge status={data.status} />
                  <Badge variant="neutral">{PROPERTY_TYPE_LABELS[data.propertyType]}</Badge>
                  <Badge variant="neutral">{ROOM_TYPE_LABELS[data.roomType]}</Badge>
                </div>
                <h1 className="text-xl font-bold text-slate-900">{data.title}</h1>
                <p className="text-sm text-slate-600">
                  {formatLkr(data.monthlyRentLkr)} / mo · Deposit:{' '}
                  {data.depositLkr !== null ? formatLkr(data.depositLkr) : 'Not specified'} ·{' '}
                  {data.location.name}
                </p>
                <p className="text-xs text-slate-500">Public landmark: {data.publicAddressNote}</p>
                <p className="whitespace-pre-line text-sm text-slate-700">{data.description}</p>
                {data.images.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {data.images.map((img) => (
                      <img
                        key={img.id}
                        src={img.secureUrl}
                        alt={img.altText || data.title}
                        className="aspect-[16/10] w-full rounded-lg border object-cover"
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No photos uploaded.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h2 className="text-base font-semibold text-slate-900">Status History</h2>
                <ul className="mt-3 space-y-2 text-xs">
                  {data.statusHistory.map((h) => (
                    <li key={h.id} className="rounded-lg border border-slate-200 p-3">
                      <span className="font-semibold text-slate-900">
                        {h.fromStatus || 'NEW'} → {h.toStatus}
                      </span>{' '}
                      by {h.actorName} ({h.actorRole})
                      {h.reason ? <p className="mt-1 text-slate-600">{h.reason}</p> : null}
                      <p className="mt-0.5 text-slate-400">{new Date(h.createdAt).toLocaleString()}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-5">
            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="text-base font-semibold text-slate-900">Moderation Decision</h2>
                <div className="text-xs text-slate-600">
                  <strong>Owner:</strong> {data.ownerAccount.fullName} ({data.ownerAccount.email}) ·{' '}
                  Account {data.ownerAccount.status}
                </div>
                <div>
                  <Label htmlFor="mod-reason">Moderation reason / feedback</Label>
                  <Textarea
                    id="mod-reason"
                    className="mt-1.5"
                    placeholder="Required for Reject, Request Changes, Suspend, or Archive (min 10 chars)..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button isLoading={busy} onClick={() => act('approve')}>
                    Approve
                  </Button>
                  <Button variant="secondary" isLoading={busy} onClick={() => act('request-changes')}>
                    Request changes
                  </Button>
                  <Button variant="destructive" isLoading={busy} onClick={() => act('reject')}>
                    Reject
                  </Button>
                  <Button variant="outline" isLoading={busy} onClick={() => act('suspend')}>
                    Suspend
                  </Button>
                </div>
                <Button variant="ghost" className="w-full text-red-700" isLoading={busy} onClick={() => act('archive')}>
                  Archive listing
                </Button>
              </CardContent>
            </Card>

            {data.reports.length > 0 ? (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-base font-semibold text-slate-900">
                    Reports ({data.reports.length})
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Reporter identity is strictly restricted to admins.
                  </p>
                  <ul className="mt-3 space-y-2.5 text-xs">
                    {data.reports.map((r) => (
                      <li key={r.id} className="rounded-lg border border-slate-200 p-3">
                        <p className="font-semibold text-slate-900">
                          {r.reason} · <Badge variant="neutral">{r.status}</Badge>
                        </p>
                        <p className="mt-1 text-slate-700">{r.description}</p>
                        <p className="mt-1 text-slate-400">
                          Reporter: {r.reporter ? `${r.reporter.fullName} (${r.reporter.email})` : 'Anonymous visitor'}
                        </p>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function AdminListingDetailPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <AdminListingDetailInner />
    </RoleGuard>
  );
}
