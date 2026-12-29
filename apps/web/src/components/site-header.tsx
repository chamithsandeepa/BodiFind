'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { Button } from '@bodifind/ui';
import { useAuth } from './auth-provider';
import { BrandLogo } from './brand-logo';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/search', label: 'Browse' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/about', label: 'About' },
];

export function SiteHeader() {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await logout();
    router.push('/');
    router.refresh();
  };

  const listCtaHref =
    user?.role === 'OWNER'
      ? '/owner/listings/new'
      : user?.role === 'ADMIN'
        ? '/admin'
        : '/register?role=OWNER';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <BrandLogo />
          <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    active
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-slate-100" />
          ) : user ? (
            <>
              {user.role === 'ADMIN' ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Admin
                </Link>
              ) : null}
              {user.role === 'OWNER' ? (
                <Link
                  href="/owner"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <LayoutDashboard className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Dashboard
                </Link>
              ) : null}
              {user.role === 'SEEKER' ? (
                <Link
                  href="/favourites"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Heart className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Saved
                </Link>
              ) : null}
              <Link
                href="/profile"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-[120px] truncate">{user.fullName.split(' ')[0]}</span>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Register
              </Link>
            </>
          )}
          <Link
            href={listCtaHref}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white shadow-xs transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            List Your Property
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-emerald-50 hover:text-emerald-800"
              >
                {link.label}
              </Link>
            ))}
            <hr className="my-2 border-slate-200" />
            {user ? (
              <>
                {user.role === 'ADMIN' ? (
                  <Link href="/admin" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100">
                    Admin Dashboard
                  </Link>
                ) : null}
                {user.role === 'OWNER' ? (
                  <Link href="/owner" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100">
                    Owner Dashboard
                  </Link>
                ) : null}
                {user.role === 'SEEKER' ? (
                  <Link href="/favourites" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100">
                    Saved Places
                  </Link>
                ) : null}
                <Link href="/profile" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100">
                  Profile Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  Sign out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 text-sm font-medium text-slate-800"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-sm font-medium text-emerald-800"
                >
                  Register
                </Link>
              </div>
            )}
            <Link
              href={listCtaHref}
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              List Your Property
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
