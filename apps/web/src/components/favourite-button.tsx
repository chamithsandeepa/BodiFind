'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from './auth-provider';

export function FavouriteButton({
  propertyId,
  initialSaved = false,
  className = '',
  showLabel = false,
}: {
  propertyId: string;
  initialSaved?: boolean;
  className?: string;
  showLabel?: boolean;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [saved, setSaved] = React.useState(initialSaved);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    setSaved(initialSaved);
  }, [initialSaved]);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }

    setBusy(true);
    const next = !saved;
    setSaved(next);
    try {
      if (next) {
        await apiFetch(`/me/favourites/${propertyId}`, { method: 'PUT' });
      } else {
        await apiFetch(`/me/favourites/${propertyId}`, { method: 'DELETE' });
      }
    } catch {
      setSaved(!next);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      aria-label={saved ? 'Remove from saved places' : 'Save this property'}
      aria-pressed={saved}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
        saved
          ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
          : 'border-slate-200 bg-white/95 text-slate-600 hover:bg-white hover:text-rose-600'
      } ${showLabel ? 'px-4 py-2 text-sm font-medium' : 'h-9 w-9'} ${className}`}
    >
      <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} aria-hidden="true" />
      {showLabel ? <span>{saved ? 'Saved' : 'Save'}</span> : null}
    </button>
  );
}
