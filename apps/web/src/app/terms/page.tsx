import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
};

export default function TermsPage() {
  return (
    <div className="container-page max-w-3xl py-12 space-y-6 text-sm leading-relaxed text-slate-700">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Terms of Service</h1>
      <p className="text-slate-500">Last updated: December 2026</p>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">1. Marketplace role</h2>
        <p>
          BodiFind provides a platform connecting property owners and accommodation seekers in Sri
          Lanka. BodiFind is not a real estate broker, landlord, or payment processor, and is not a
          party to any tenancy agreement between users.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">2. Owner responsibilities</h2>
        <p>
          Owners must provide truthful pricing in LKR, accurate availability, lawful property
          details, and only photos they have permission to publish. Listings remain hidden until
          approved by moderators and may be suspended for policy violations or inaccurate details.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">3. No implied verification</h2>
        <p>
          Moderation reviews check listing completeness and policy compliance. They do not
          constitute an on-site legal or structural inspection. Seekers should always inspect a
          property and verify ownership in person before paying any amount.
        </p>
      </section>
    </div>
  );
}
