import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Target, Users } from 'lucide-react';
import { Button } from '@bodifind/ui';

export const metadata: Metadata = {
  title: 'About BodiFind',
  description: 'Learn why BodiFind was built to make finding boarding places and rooms in Sri Lanka transparent and trustworthy.',
};

export default function AboutPage() {
  return (
    <div className="container-page max-w-4xl py-12">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        About BodiFind
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
        Finding a safe, fairly priced boarding room, hostel, or annex in Sri Lanka shouldn&apos;t
        depend on scattered social media posts or unverified word-of-mouth. BodiFind brings
        accommodation seekers and property owners together on a single, transparent marketplace.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: 'Moderated Marketplace',
            body: 'Every submitted listing is reviewed by an administrator before it becomes visible in public search.',
          },
          {
            icon: Target,
            title: 'Transparent Pricing',
            body: 'Monthly rent, refundable deposits, and additional utility charges are shown clearly in LKR.',
          },
          {
            icon: Users,
            title: 'Direct Connection',
            body: 'Seekers contact owners directly via phone or WhatsApp without paying broker commissions.',
          },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-5">
            <item.icon className="h-6 w-6 text-emerald-600" aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">{item.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <h2 className="text-lg font-semibold text-slate-900">Ready to get started?</h2>
        <p className="mt-1.5 text-sm text-slate-700">
          Browse approved listings near your campus or workplace, or register as an owner to publish
          your property.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/search"><Button>Browse listings</Button></Link>
          <Link href="/register?role=OWNER"><Button variant="outline" className="bg-white">List your property</Button></Link>
        </div>
      </div>
    </div>
  );
}
