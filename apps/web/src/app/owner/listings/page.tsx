'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Edit, Eye, Pause, PlusCircle, RefreshCw, Send, Trash2 } from 'lucide-react';
import {
  formatLkr,
  PROPERTY_TYPE_LABELS,
  type PropertySummaryDto,
} from '@bodifind/contracts';
import { Alert, Button, Card, CardContent, Skeleton } from '@bodifind/ui';
import { RoleGuard } from '@/components/role-guard';
import { PropertyStatusBadge } from '@/components/status-badges';
import { apiFetch } from '@/lib/api';

interface OwnerPropertyItem extends PropertySummaryDto {
  moderationNote?: string | null;
  contactClickCount?: number;
  viewCount?: number;
}

function OwnerListingsInner() {
  const searchParams = useSearchParams();
  const [items, setItems] = React.useState<OwnerPropertyItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [notice, setNotice] = React.useState<{ type: 'success' | 'danger'; text: string } | null>(
    searchParams.get('submitted')
      ? { type: 'success', text: 'Your listing has been submitted for admin approval.' }
      : null,
  );

  const load = React.useCallback(() => {
    setLoading(true);
    apiFetch<OwnerPropertyItem[]>('/owner/properties')
      .then((res) => setItems(res.data ?? []))
      .catch((err) =>
        setNotice({
          type: 'danger',
          text: err instanceof Error ? err.message : 'Unable to load listings.',
        }),
      )
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const runAction = async (
    url: string,
    method: 'POST' | 'DELETE',
    successMsg: string,
    body?: unknown,
  ) => {
    setNotice(null);
    try {
      await apiFetch(url, {
        method,
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      setNotice({ type: 'success', text: successMsg });
      load();
    } catch (err) {
      setNotice({
        type: 'danger',
        text: err instanceof Error ? err.message : 'Action failed.',
      });
    }
  };

  return (
    <div className="container-page py-10">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Listings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, submit, pause, renew, or mark rooms as rented.
          </p>
        </div>
        <Link href="/owner/listings/new">
          <Button>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            New Listing
          </Button>
        </Link>
      </div>

      {notice ? <Alert variant={notice.type} className="mt-5">{notice.text}</Alert> : null}

      {loading ? (
        <div className="mt-6 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="mt-6">
          <CardContent className="py-14 text-center">
            <h2 className="text-base font-semibold text-slate-900">No listings created yet</h2>
            <p className="mt-1 text-sm text-slate-600">
              Publish your first boarding room, hostel, annex, or rental room.
            </p>
            <Link href="/owner/listings/new" className="mt-5 inline-block">
              <Button>Create listing</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <PropertyStatusBadge status={item.status} />
                      <span className="text-xs text-slate-500">
                        {PROPERTY_TYPE_LABELS[item.propertyType]} · {item.location.name}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold text-slate-900">{item.title}</h2>
                    <p className="text-sm font-medium text-emerald-800">
                      {formatLkr(item.monthlyRentLkr)} / month · {item.availableRooms} room(s) ·{' '}
                      <span className="text-slate-500 font-normal">
                        {item.contactClickCount ?? 0} contact clicks · {item.viewCount ?? 0} views
                      </span>
                    </p>
                    {item.moderationNote ? (
                      <Alert variant="warning" className="mt-2 py-2 text-xs">
                        <strong>Moderator feedback:</strong> {item.moderationNote}
                      </Alert>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link href={`/owner/listings/${item.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </Button>
                    </Link>

                    {item.status === 'APPROVED' ? (
                      <>
                        <Link href={`/property/${item.slug}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            View
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            runAction(
                              `/owner/properties/${item.id}/pause`,
                              'POST',
                              'Listing paused and hidden from public search.',
                            )
                          }
                        >
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          Pause
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            runAction(
                              `/owner/properties/${item.id}/availability`,
                              'POST',
                              'Listing marked as rented.',
                              { availabilityStatus: 'RENTED', availableRooms: 0 },
                            )
                          }
                        >
                          Mark rented
                        </Button>
                      </>
                    ) : null}

                    {['DRAFT', 'CHANGES_REQUESTED', 'REJECTED'].includes(item.status) ? (
                      <Button
                        size="sm"
                        onClick={() =>
                          runAction(
                            `/owner/properties/${item.id}/submit`,
                            'POST',
                            'Listing submitted for moderation.',
                          )
                        }
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        Submit
                      </Button>
                    ) : null}

                    {['PAUSED', 'EXPIRED', 'RENTED'].includes(item.status) ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          runAction(
                            `/owner/properties/${item.id}/renew`,
                            'POST',
                            'Listing renewed.',
                          )
                        }
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        Renew
                      </Button>
                    ) : null}

                    {['DRAFT', 'CHANGES_REQUESTED', 'REJECTED', 'PAUSED', 'EXPIRED', 'RENTED'].includes(
                      item.status,
                    ) ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          runAction(
                            `/owner/properties/${item.id}`,
                            'DELETE',
                            'Listing archived.',
                          )
                        }
                        aria-label="Delete listing"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    ) : null}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OwnerListingsPage() {
  return (
    <RoleGuard allowedRoles={['OWNER']}>
      <React.Suspense fallback={<div className="container-page py-12"><Skeleton className="h-40 w-full" /></div>}>
        <OwnerListingsInner />
      </React.Suspense>
    </RoleGuard>
  );
}
