'use client';

import * as React from 'react';
import { Alert, Badge, Button, Card, CardContent, Input, Select, Skeleton } from '@bodifind/ui';
import { RoleGuard } from '@/components/role-guard';
import { AdminNav } from '@/features/admin/admin-nav';
import { apiFetch } from '@/lib/api';

interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
  status: string;
  propertyCount: number;
  createdAt: string;
}

function AdminUsersInner() {
  const [q, setQ] = React.useState('');
  const [role, setRole] = React.useState('');
  const [users, setUsers] = React.useState<AdminUserRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [notice, setNotice] = React.useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const load = React.useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (role) params.set('role', role);
    apiFetch<AdminUserRow[]>(`/admin/users?${params.toString()}`)
      .then((res) => setUsers(res.data ?? []))
      .catch((err) => setNotice({ type: 'danger', text: err instanceof Error ? err.message : 'Unable to load users.' }))
      .finally(() => setLoading(false));
  }, [q, role]);

  React.useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async (user: AdminUserRow, status: 'ACTIVE' | 'SUSPENDED') => {
    setNotice(null);
    const reason =
      status === 'SUSPENDED'
        ? 'Suspended by administrator during policy review'
        : 'Reactivated by administrator';
    try {
      await apiFetch(`/admin/users/${user.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reason }),
      });
      setNotice({ type: 'success', text: `${user.email} status updated to ${status}.` });
      load();
    } catch (err) {
      setNotice({ type: 'danger', text: err instanceof Error ? err.message : 'Action failed.' });
    }
  };

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">User Management</h1>
      <p className="mt-1 mb-6 text-sm text-slate-600">Search users, inspect account states, and suspend or reactivate non-admin accounts.</p>
      <AdminNav />

      <div className="mb-5 flex flex-wrap gap-3">
        <Input placeholder="Search name or email..." value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
        <Select value={role} onChange={(e) => setRole(e.target.value)} className="w-40">
          <option value="">All roles</option>
          <option value="SEEKER">Seekers</option>
          <option value="OWNER">Owners</option>
          <option value="ADMIN">Admins</option>
        </Select>
      </div>

      {notice ? <Alert variant={notice.type} className="mb-4">{notice.text}</Alert> : null}

      {loading ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <Card key={u.id}>
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">{u.fullName}</span>
                    <Badge variant="neutral">{u.role}</Badge>
                    <Badge variant={u.status === 'SUSPENDED' ? 'danger' : 'default'}>{u.status}</Badge>
                  </div>
                  <p className="text-xs text-slate-500">
                    {u.email} · {u.propertyCount} listing(s) · Joined {new Date(u.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {u.role !== 'ADMIN' ? (
                  u.status === 'SUSPENDED' ? (
                    <Button size="sm" variant="secondary" onClick={() => toggleStatus(u, 'ACTIVE')}>
                      Reactivate
                    </Button>
                  ) : (
                    <Button size="sm" variant="destructive" onClick={() => toggleStatus(u, 'SUSPENDED')}>
                      Suspend
                    </Button>
                  )
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <AdminUsersInner />
    </RoleGuard>
  );
}
