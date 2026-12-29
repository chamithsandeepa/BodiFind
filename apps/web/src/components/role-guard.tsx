'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import type { UserRole } from '@bodifind/contracts';
import { Button, Skeleton } from '@bodifind/ui';
import { useAuth } from './auth-provider';

export function RoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading) {
    return (
      <div className="container-page py-12 space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-page flex min-h-[55vh] flex-col items-center justify-center py-16 text-center">
        <ShieldAlert className="h-10 w-10 text-emerald-600" aria-hidden="true" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Sign in required</h1>
        <p className="mt-1.5 max-w-sm text-sm text-slate-600">
          Please sign in with an authorized account to access this page.
        </p>
        <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="mt-5">
          <Button>Sign in</Button>
        </Link>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="container-page flex min-h-[55vh] flex-col items-center justify-center py-16 text-center">
        <ShieldAlert className="h-10 w-10 text-red-600" aria-hidden="true" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Access denied</h1>
        <p className="mt-1.5 max-w-md text-sm text-slate-600">
          Your account role ({user.role}) does not have permission to view this section.
        </p>
        <Link href="/" className="mt-5">
          <Button variant="outline">Back to homepage</Button>
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
