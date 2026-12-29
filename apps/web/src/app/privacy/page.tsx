import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
};

export default function PrivacyPage() {
  return (
    <div className="container-page max-w-3xl py-12 space-y-6 text-sm leading-relaxed text-slate-700">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Privacy Policy</h1>
      <p className="text-slate-500">Last updated: December 2026</p>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">1. Information we collect</h2>
        <p>
          When you register on BodiFind, we collect your name, email address, optional phone number,
          and account role. Property owners also submit listing details, general area descriptions,
          contact numbers, and property photos they choose to publish.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">2. Location privacy</h2>
        <p>
          Exact residential addresses are not publicly displayed by default. Public listings show a
          city/town and an owner-provided public landmark note so seekers understand proximity while
          protecting residents&apos; privacy.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">3. Security &amp; cookies</h2>
        <p>
          Passwords are stored using strong Argon2id hashing. Browser authentication uses HttpOnly
          session cookies rather than storing long-lived credentials in local storage. Reporter
          identities on flagged listings are kept confidential and never shared with owners.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">4. Payments</h2>
        <p>
          The BodiFind MVP does not process online rent, deposit, or card payments and does not
          collect banking credentials.
        </p>
      </section>
    </div>
  );
}
