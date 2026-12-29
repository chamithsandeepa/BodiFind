'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { RoleGuard } from '@/components/role-guard';
import { ListingWizard } from '@/features/owner/listing-wizard';

export default function NewListingPage() {
  return (
    <RoleGuard allowedRoles={['OWNER']}>
      <div className="container-page max-w-4xl py-8">
        <Link
          href="/owner/listings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to my listings
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          Create a new listing
        </h1>
        <p className="mt-1 mb-6 text-sm text-slate-600">
          Complete the steps below. Listings are reviewed by moderators before appearing publicly.
        </p>
        <ListingWizard />
      </div>
    </RoleGuard>
  );
}
