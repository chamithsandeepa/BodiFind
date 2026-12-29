import type { Metadata } from 'next';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Alert } from '@bodifind/ui';

export const metadata: Metadata = {
  title: 'Safety Guidelines',
  description: 'Important safety advice for renting boarding rooms, hostels, and annexes in Sri Lanka.',
};

export default function SafetyPage() {
  return (
    <div className="container-page max-w-3xl py-12">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-8 w-8 text-emerald-600" aria-hidden="true" />
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Safety Guidelines</h1>
      </div>
      <p className="mt-3 text-base text-slate-600">
        Your safety matters. Keep these practical precautions in mind when searching for or listing
        accommodation on BodiFind.
      </p>

      <Alert variant="warning" className="mt-6">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <strong>Never pay online before viewing.</strong> BodiFind does not collect rent, advance
          payments, or key money. Always inspect the room and confirm the owner&apos;s identity in
          person before transferring any money.
        </div>
      </Alert>

      <h2 className="mt-8 text-lg font-semibold text-slate-900">Tips for accommodation seekers</h2>
      <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
        {[
          'Visit during daylight hours and take a friend or family member when possible.',
          'Confirm total monthly cost including electricity, water, meals, and internet charges.',
          'Check locks, lighting, water supply, ventilation, and mobile signal inside the room.',
          'Ask for a written receipt or basic tenancy agreement covering your refundable deposit.',
          'Use the "Report listing" button if a listing looks fraudulent, misleading, or unsafe.',
        ].map((tip) => (
          <li key={tip} className="flex gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{tip}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-lg font-semibold text-slate-900">Tips for property owners</h2>
      <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
        {[
          'Do not post exact private house numbers or NIC copies in public descriptions or photos.',
          'Upload only recent, genuine photos that you own or have permission to publish.',
          'Update room availability promptly so seekers do not make unnecessary trips.',
          'Clearly state house rules, visiting hours, and deposit refund terms up front.',
        ].map((tip) => (
          <li key={tip} className="flex gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{tip}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
