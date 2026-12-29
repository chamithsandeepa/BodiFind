import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PropertyCard } from './property-card';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/',
}));

vi.mock('./auth-provider', () => ({
  useAuth: () => ({ user: null, loading: false, refreshUser: vi.fn(), logout: vi.fn(), setUser: vi.fn() }),
}));

describe('PropertyCard', () => {
  it('renders monthly LKR rent, location, room type, and availability', () => {
    render(
      <PropertyCard
        property={{
          id: '11111111-1111-4111-8111-111111111111',
          slug: 'kelaniya-single-room',
          title: 'Quiet Single Room near Kelaniya University',
          propertyType: 'BOARDING_ROOM',
          roomType: 'SINGLE',
          monthlyRentLkr: 16500,
          depositLkr: 16500,
          genderSuitability: 'STUDENTS_ONLY',
          availabilityStatus: 'AVAILABLE',
          availableRooms: 2,
          lastConfirmedAt: new Date().toISOString(),
          status: 'APPROVED',
          publicAddressNote: 'Near Dalugama junction',
          location: {
            id: '22222222-2222-4222-8222-222222222222',
            name: 'Kelaniya',
            slug: 'kelaniya',
            districtName: 'Gampaha',
          },
          coverImage: null,
          imageCount: 0,
          facilities: [{ id: 'f1', name: 'Wi-Fi', slug: 'wifi', icon: 'wifi' }],
          createdAt: new Date().toISOString(),
        }}
      />,
    );

    expect(screen.getByText('Quiet Single Room near Kelaniya University')).toBeInTheDocument();
    expect(screen.getByText(/16,500/)).toBeInTheDocument();
    expect(screen.getByText(/Kelaniya, Gampaha/)).toBeInTheDocument();
    expect(screen.getByText('Single Room')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
  });
});
