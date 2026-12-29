import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';
import type { LocationDto, PropertySummaryDto } from '@bodifind/contracts';
import { Button } from '@bodifind/ui';
import { HeroSearchForm } from '@/components/hero-search-form';
import { PropertyCard } from '@/components/property-card';
import { serverPublicFetch } from '@/lib/api';

export const revalidate = 60;

export default async function HomePage() {
  const [listingsRes, locationsRes] = await Promise.all([
    serverPublicFetch<PropertySummaryDto[]>('/properties?limit=6&sort=newest', 60),
    serverPublicFetch<LocationDto[]>('/locations?popular=true', 300),
  ]);

  const latestListings = listingsRes.data ?? [];
  const popularLocations = (locationsRes.data ?? []).slice(0, 8);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-emerald-50/40">
        <div className="container-page grid items-center gap-10 py-12 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-medium text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Admin-reviewed Sri Lankan listings
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Find trusted boarding places &amp; rooms across Sri Lanka
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Compare boarding rooms, student hostels, annexes, and rental rooms with clear LKR
              pricing, confirmed availability, and direct owner contact.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                No broker fees
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Reviewed before publishing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Direct Call &amp; WhatsApp
              </span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <img
              src="/images/hero-residence.jpg"
              alt="Bright modern boarding room interior in Sri Lanka"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>

        <div className="container-page pb-12">
          <HeroSearchForm />
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="font-medium text-slate-500">Quick search:</span>
            {[
              { label: 'Kelaniya', href: '/search?location=kelaniya' },
              { label: 'Nugegoda', href: '/search?location=nugegoda' },
              { label: 'Malabe', href: '/search?location=malabe' },
              { label: 'Moratuwa', href: '/search?location=moratuwa' },
              { label: 'Peradeniya', href: '/search?location=peradeniya' },
              { label: 'Female only', href: '/search?genderSuitability=FEMALE_ONLY' },
            ].map((chip) => (
              <Link
                key={chip.label}
                href={chip.href}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
              >
                {chip.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Approved Listings */}
      <section className="container-page py-14 sm:py-16">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Latest approved listings
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Every listing shown below has passed moderation and has active availability.
            </p>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Browse all accommodation
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {latestListings.length > 0 ? (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestListings.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="mt-7 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
            <Building2 className="mx-auto h-10 w-10 text-emerald-600/80" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              {listingsRes.error
                ? 'Listings are currently unavailable'
                : 'No approved listings published yet'}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              {listingsRes.error
                ? 'We could not connect to the BodiFind API right now. Please try again shortly.'
                : 'BodiFind only displays genuine, admin-approved accommodation. Are you a property owner? List your place for free.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link href="/register?role=OWNER">
                <Button>List Your Property</Button>
              </Link>
              <Link href="/search">
                <Button variant="outline">Open Search Page</Button>
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Popular Locations */}
      <section className="border-y border-slate-200 bg-slate-50/70 py-14 sm:py-16">
        <div className="container-page">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Popular locations in Sri Lanka
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Explore boarding houses and annexes near major towns, universities, and work hubs.
          </p>

          {popularLocations.length > 0 ? (
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {popularLocations.map((loc) => (
                <Link
                  key={loc.id}
                  href={`/locations/${loc.slug}`}
                  className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-300 hover:bg-emerald-50/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">{loc.name}</p>
                      <p className="text-xs text-slate-500">
                        {loc.districtName ? `${loc.districtName} District` : 'Sri Lanka'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-emerald-700">
                    {loc.propertyCount ?? 0} live
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {['Colombo', 'Kelaniya', 'Nugegoda', 'Malabe', 'Moratuwa', 'Kandy', 'Peradeniya', 'Galle'].map(
                (city) => (
                  <Link
                    key={city}
                    href={`/locations/${city.toLowerCase()}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-300"
                  >
                    <MapPin className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                    <span className="font-semibold text-slate-900">{city}</span>
                  </Link>
                ),
              )}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="container-page py-14 sm:py-16">
        <div className="max-w-xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">How BodiFind works</h2>
          <p className="mt-1 text-sm text-slate-600">
            Simple, transparent discovery without hidden middlemen or confusing classifieds.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Search,
              title: '1. Search with real filters',
              desc: 'Filter by town, monthly budget in LKR, room type, gender suitability, and essential facilities like Wi-Fi or attached bath.',
            },
            {
              icon: ShieldCheck,
              title: '2. Review moderated details',
              desc: 'Every listing passes moderation before appearing publicly. Check deposit terms, house rules, and last-confirmed availability.',
            },
            {
              icon: Smartphone,
              title: '3. Contact the owner directly',
              desc: 'Call or message the property owner on WhatsApp directly. Arrange a physical visit before making any payment.',
            },
          ].map((step) => (
            <div key={step.title} className="rounded-xl border border-slate-200 bg-white p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <step.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Split */}
      <section className="border-t border-slate-200 bg-slate-50/70 py-14 sm:py-16">
        <div className="container-page grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              For Students &amp; Working People
            </span>
            <h3 className="mt-4 text-xl font-bold text-slate-900">Find a place that fits your budget</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" aria-hidden="true" />
                Clear monthly rent, deposit, and additional utility charge details.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" aria-hidden="true" />
                Save favourite rooms to compare them side by side later.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" aria-hidden="true" />
                Report inaccurate or suspicious listings directly to moderators.
              </li>
            </ul>
            <Link href="/search" className="mt-6 inline-block">
              <Button variant="secondary">Start browsing</Button>
            </Link>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-900 p-6 text-white sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-800 px-3 py-1 text-xs font-medium text-emerald-100">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              For Property Owners
            </span>
            <h3 className="mt-4 text-xl font-bold">Manage boarding rooms effortlessly</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-emerald-50/90">
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" aria-hidden="true" />
                Publish photos, room counts, facilities, and house rules in minutes.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" aria-hidden="true" />
                Pause or mark rooms as rented immediately when occupied.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" aria-hidden="true" />
                Track phone &amp; WhatsApp inquiry clicks from your dashboard.
              </li>
            </ul>
            <Link href="/register?role=OWNER" className="mt-6 inline-block">
              <Button className="bg-white text-emerald-900 hover:bg-emerald-50">
                List Your Property
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Safety Banner */}
      <section className="container-page py-12">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Safety &amp; trust come first</h3>
              <p className="mt-1 text-sm text-slate-700">
                Exact residential addresses are kept private by default, and BodiFind never asks you
                to pay rent or key money online. Inspect in person before paying.
              </p>
            </div>
          </div>
          <Link href="/safety" className="shrink-0">
            <Button variant="outline" className="bg-white">
              Read safety tips
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
