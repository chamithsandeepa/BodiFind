import Link from 'next/link';
import { BrandLogo } from './brand-logo';

const POPULAR_LINKS = [
  { label: 'Colombo', href: '/locations/colombo' },
  { label: 'Kelaniya', href: '/locations/kelaniya' },
  { label: 'Nugegoda', href: '/locations/nugegoda' },
  { label: 'Malabe', href: '/locations/malabe' },
  { label: 'Moratuwa', href: '/locations/moratuwa' },
  { label: 'Kandy & Peradeniya', href: '/locations/peradeniya' },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="container-page py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <BrandLogo />
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Sri Lanka&apos;s dedicated marketplace for boarding rooms, hostels, annexes, and
              rental rooms with moderated listings and transparent pricing in LKR.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Explore</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/search" className="hover:text-emerald-700">Browse all listings</Link></li>
              <li><Link href="/search?propertyType=BOARDING_ROOM" className="hover:text-emerald-700">Boarding rooms</Link></li>
              <li><Link href="/search?propertyType=STUDENT_HOSTEL" className="hover:text-emerald-700">Student hostels</Link></li>
              <li><Link href="/search?propertyType=ANNEX" className="hover:text-emerald-700">Annexes</Link></li>
              <li><Link href="/search?propertyType=RENTAL_ROOM" className="hover:text-emerald-700">Rental rooms</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Popular Locations</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {POPULAR_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-emerald-700">{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Platform &amp; Trust</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/how-it-works" className="hover:text-emerald-700">How BodiFind works</Link></li>
              <li><Link href="/safety" className="hover:text-emerald-700">Safety guidelines</Link></li>
              <li><Link href="/about" className="hover:text-emerald-700">About BodiFind</Link></li>
              <li><Link href="/contact" className="hover:text-emerald-700">Contact</Link></li>
              <li><Link href="/privacy" className="hover:text-emerald-700">Privacy policy</Link></li>
              <li><Link href="/terms" className="hover:text-emerald-700">Terms of service</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} BodiFind. All rights reserved.</p>
          <p>BodiFind does not collect rent or deposits. Always inspect a place before paying.</p>
        </div>
      </div>
    </footer>
  );
}
