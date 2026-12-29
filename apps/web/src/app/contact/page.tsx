import type { Metadata } from 'next';
import Link from 'next/link';
import { Flag, Mail, ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '@bodifind/ui';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'How to reach the BodiFind team or report an issue with a listing.',
};

export default function ContactPage() {
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Contact BodiFind</h1>
      <p className="mt-3 text-base text-slate-600">
        Need help with your listing, account, or reporting a suspicious accommodation ad?
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <Mail className="h-6 w-6 text-emerald-600" aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">General Support</h2>
            <p className="mt-1 text-sm text-slate-600">
              For account help or owner onboarding inquiries, contact your configured BodiFind
              support email once deployed.
            </p>
            <p className="mt-3 text-sm font-medium text-emerald-700">support@bodifind.lk</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <Flag className="h-6 w-6 text-emerald-600" aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">Report a Listing</h2>
            <p className="mt-1 text-sm text-slate-600">
              Open the listing page and click &ldquo;Report listing&rdquo; so moderators receive the
              exact property reference privately.
            </p>
            <Link href="/search" className="mt-3 inline-block text-sm font-medium text-emerald-700 hover:underline">
              Browse listings
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
        <p>
          Reporter identities are never disclosed to property owners. All moderation reviews are
          logged securely in the admin audit trail.
        </p>
      </div>
    </div>
  );
}
