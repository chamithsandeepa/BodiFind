import Link from 'next/link';
import { Button } from '@bodifind/ui';

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The page or listing you are looking for may have been removed, expired, or moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/"><Button>Go home</Button></Link>
        <Link href="/search"><Button variant="outline">Browse accommodation</Button></Link>
      </div>
    </div>
  );
}
