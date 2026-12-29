'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  REPORT_REASON_LABELS,
  REPORT_STATUS_LABELS,
  type PropertyReportDto,
  type ReportStatus,
} from '@bodifind/contracts';
import { Alert, Badge, Button, Card, CardContent, Select, Skeleton, Textarea } from '@bodifind/ui';
import { RoleGuard } from '@/components/role-guard';
import { AdminNav } from '@/features/admin/admin-nav';
import { apiFetch } from '@/lib/api';

function AdminReportsInner() {
  const [statusFilter, setStatusFilter] = React.useState('');
  const [reports, setReports] = React.useState<PropertyReportDto[]>([]);
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [loading, setLoading] = React.useState(true);
  const [notice, setNotice] = React.useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const load = React.useCallback(() => {
    setLoading(true);
    const qs = statusFilter ? `?status=${statusFilter}` : '';
    apiFetch<PropertyReportDto[]>(`/admin/reports${qs}`)
      .then((res) => setReports(res.data ?? []))
      .catch((err) => setNotice({ type: 'danger', text: err instanceof Error ? err.message : 'Failed to load reports.' }))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  React.useEffect(() => {
    load();
  }, [load]);

  const updateReport = async (id: string, nextStatus: ReportStatus) => {
    setNotice(null);
    try {
      await apiFetch(`/admin/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus, adminNotes: notes[id] || undefined }),
      });
      setNotice({ type: 'success', text: `Report marked as ${REPORT_STATUS_LABELS[nextStatus]}.` });
      load();
    } catch (err) {
      setNotice({ type: 'danger', text: err instanceof Error ? err.message : 'Update failed.' });
    }
  };

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Reported Listings</h1>
      <p className="mt-1 mb-6 text-sm text-slate-600">
        Review community reports. Reporter identities are never shared with property owners.
      </p>
      <AdminNav />

      <div className="mb-5">
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-48">
          <option value="">All report statuses</option>
          <option value="OPEN">Open</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="RESOLVED">Resolved</option>
          <option value="DISMISSED">Dismissed</option>
        </Select>
      </div>

      {notice ? <Alert variant={notice.type} className="mb-4">{notice.text}</Alert> : null}

      {loading ? (
        <Skeleton className="h-48 w-full" />
      ) : reports.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-sm text-slate-600">No reports found.</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <Card key={report.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={report.status === 'OPEN' ? 'danger' : 'neutral'}>
                      {REPORT_STATUS_LABELS[report.status]}
                    </Badge>
                    <span className="text-sm font-semibold text-slate-900">
                      {REPORT_REASON_LABELS[report.reason]}
                    </span>
                  </div>
                  <Link
                    href={`/admin/listings/${report.propertyId}`}
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Inspect: {report.propertyTitle}
                  </Link>
                </div>

                <p className="text-sm text-slate-700">{report.description}</p>
                <p className="text-xs text-slate-500">
                  Submitted {new Date(report.createdAt).toLocaleString()} · Reporter:{' '}
                  {report.reporter ? `${report.reporter.fullName} (${report.reporter.email})` : 'Anonymous'}
                </p>

                {['OPEN', 'UNDER_REVIEW'].includes(report.status) ? (
                  <div className="space-y-2 pt-2">
                    <Textarea
                      placeholder="Internal admin notes..."
                      className="min-h-[70px]"
                      value={notes[report.id] ?? report.adminNotes ?? ''}
                      onChange={(e) => setNotes((p) => ({ ...p, [report.id]: e.target.value }))}
                    />
                    <div className="flex flex-wrap gap-2">
                      {report.status === 'OPEN' ? (
                        <Button size="sm" variant="outline" onClick={() => updateReport(report.id, 'UNDER_REVIEW')}>
                          Mark under review
                        </Button>
                      ) : null}
                      <Button size="sm" onClick={() => updateReport(report.id, 'RESOLVED')}>
                        Resolve
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => updateReport(report.id, 'DISMISSED')}>
                        Dismiss
                      </Button>
                    </div>
                  </div>
                ) : report.adminNotes ? (
                  <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                    <strong>Notes:</strong> {report.adminNotes}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminReportsPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <AdminReportsInner />
    </RoleGuard>
  );
}
