import Link from 'next/link';
import { Home } from 'lucide-react';

export function BrandLogo({ className = '' }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2 font-bold tracking-tight text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md ${className}`}
      aria-label="BodiFind Home"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
        <Home className="h-4.5 w-4.5" strokeWidth={2.3} aria-hidden="true" />
      </span>
      <span className="text-lg">
        Bodi<span className="text-emerald-600">Find</span>
      </span>
    </Link>
  );
}
