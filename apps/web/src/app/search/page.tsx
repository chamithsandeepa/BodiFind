import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Skeleton } from '@bodifind/ui';
import { SearchPageClient } from '@/features/search/search-client';

export const metadata: Metadata = {
  title: 'Search Boarding Rooms & Accommodation',
  description:
    'Search moderated boarding rooms, student hostels, annexes, and rental rooms across Sri Lanka by city, rent in LKR, room type, and facilities.',
};

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-8">
          <Skeleton className="h-10 w-64" />
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-72 w-full" />
            ))}
          </div>
        </div>
      }
    >
      <SearchPageClient />
    </Suspense>
  );
}
