import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, ClipboardCheck, Home, PhoneCall, Search } from 'lucide-react';
import { Button } from '@bodifind/ui';

export const metadata: Metadata = {
  title: 'How It Works',
  description: 'Step-by-step guide for accommodation seekers and property owners on BodiFind.',
};

export default function HowItWorksPage() {
  return (
    <div className="container-page max-w-4xl py-12">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        How BodiFind Works
      </h1>
      <p className="mt-3 text-base text-slate-600">
        Designed for Sri Lankan students, working professionals, families, and property owners.
      </p>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-slate-900">For accommodation seekers</h2>
        <div className="mt-5 space-y-4">
          {[
            { icon: Search, title: 'Search by location, budget, and suitability', desc: 'Use our filters to narrow listings by town, monthly rent in LKR, room type, gender suitability, meals, parking, and facilities.' },
            { icon: ClipboardCheck, title: 'Inspect listing details & freshness', desc: 'Review deposit terms, utility notes, house rules, and when the owner last confirmed room availability.' },
            { icon: PhoneCall, title: 'Contact owner & visit in person', desc: 'Call or message on WhatsApp directly. Never pay rent or key money before inspecting the property in person.' },
          ].map((item) => (
            <div key={item.title} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold text-slate-900">For property owners</h2>
        <div className="mt-5 space-y-4">
          {[
            { icon: Home, title: 'Create a detailed listing', desc: 'Add accurate rent, deposit, public landmark note, room options, facilities, and up to 12 clear photos.' },
            { icon: CheckCircle2, title: 'Submit for moderation', desc: 'Our moderators review every listing before publishing. If anything needs clarification, you receive clear feedback.' },
            { icon: ClipboardCheck, title: 'Keep availability fresh', desc: 'Pause listings, mark rooms as rented, or renew active places with one click from your owner dashboard.' },
          ].map((item) => (
            <div key={item.title} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/search"><Button>Browse accommodation</Button></Link>
        <Link href="/register?role=OWNER"><Button variant="outline">Create owner account</Button></Link>
      </div>
    </div>
  );
}
