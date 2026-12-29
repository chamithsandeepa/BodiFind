'use client';

import * as React from 'react';
import type { AuditLogDto } from '@bodifind/contracts';
import { Alert, Badge, Card, CardContent, Skeleton } from '@bodifind/ui';
import { RoleGuard } from '@/components/role-guard';
import { AdminNav } from '@/features/admin/admin-nav';
import { apiFetch } from '@/lib/api';

function AdminAuditLogInner() {
  const [logs, setLogs] = React.useState<AuditLogDto[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    apiFetch<AuditLogDto[]>('/admin/audit-logs')
      .then((res) => setLogs(res.data ?? []))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load audit logs.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Admin Audit Log</h1>
      <p className="mt-1 mb-6 text-sm text-slate-600">
        Immutable record of moderation approvals, rejections, suspensions, report updates, and account changes.
      </p>
      <AdminNav />

      {error ? <Alert variant="danger" className="mb-4">{error}</Alert> : null}

      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : logs.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-sm text-slate-600">No audit log entries recorded yet.</CardContent></Card>
      ) : (
        <div className="space-y-2.5">
          {logs.map((log) => (
            <Card key={log.id}>
              <CardContent className="flex flex-col gap-1 p-4 text-xs sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default">{log.action}</Badge>
                    <span className="font-medium text-slate-900">
                      {log.entityType} ({log.entityId.slice(0, 8)}...)
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600">
                    Actor: {log.actorName} ({log.actorEmail}){log.reason ? ` — ${log.reason}` : ''}
                  </p>
                </div>
                <span className="shrink-0 text-slate-400">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminAuditLogPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <AdminAuditLogInner />
    </RoleGuard>
  );
}
