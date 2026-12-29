'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { PROPERTY_TYPE_LABELS, type PropertyType } from '@bodifind/contracts';
import { Button, Input, Select } from '@bodifind/ui';

const BUDGET_PRESETS = [
  { label: 'Any budget', value: '' },
  { label: 'Up to Rs. 10,000', value: '10000' },
  { label: 'Up to Rs. 15,000', value: '15000' },
  { label: 'Up to Rs. 25,000', value: '25000' },
  { label: 'Up to Rs. 40,000', value: '40000' },
  { label: 'Up to Rs. 60,000', value: '60000' },
  { label: 'Up to Rs. 100,000', value: '100000' },
];

export function HeroSearchForm() {
  const router = useRouter();
  const [location, setLocation] = React.useState('');
  const [propertyType, setPropertyType] = React.useState('');
  const [maxRent, setMaxRent] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set('location', location.trim());
    if (propertyType) params.set('propertyType', propertyType);
    if (maxRent) params.set('maxRent', maxRent);
    router.push(`/search${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_8px_28px_-6px_rgba(15,23,42,0.1)] sm:p-4 md:grid-cols-[1.4fr_1fr_1fr_auto]"
      role="search"
      aria-label="Search accommodation"
    >
      <div className="relative flex items-center">
        <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-emerald-600" aria-hidden="true" />
        <Input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City, town, or university (e.g. Kelaniya, Nugegoda)"
          aria-label="Location"
          className="h-11 pl-9"
        />
      </div>

      <div className="relative">
        <Select
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value)}
          aria-label="Property type"
          className="h-11"
        >
          <option value="">All property types</option>
          {(Object.entries(PROPERTY_TYPE_LABELS) as Array<[PropertyType, string]>).map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ),
          )}
        </Select>
      </div>

      <div className="relative flex items-center">
        <SlidersHorizontal className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" aria-hidden="true" />
        <Select
          value={maxRent}
          onChange={(e) => setMaxRent(e.target.value)}
          aria-label="Maximum monthly rent"
          className="h-11 pl-9"
        >
          {BUDGET_PRESETS.map((preset) => (
            <option key={preset.value || 'any'} value={preset.value}>
              {preset.label}
            </option>
          ))}
        </Select>
      </div>

      <Button type="submit" size="lg" className="h-11 px-6">
        <Search className="h-4 w-4" aria-hidden="true" />
        Search
      </Button>
    </form>
  );
}
