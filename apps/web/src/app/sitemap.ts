import type { MetadataRoute } from 'next';
import type { LocationDto, PropertySummaryDto } from '@bodifind/contracts';
import { APP_URL, serverPublicFetch } from '@/lib/api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    '',
    '/search',
    '/about',
    '/how-it-works',
    '/safety',
    '/contact',
    '/privacy',
    '/terms',
  ].map((route) => ({
    url: `${APP_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/search' ? ('daily' as const) : ('monthly' as const),
    priority: route === '' ? 1 : route === '/search' ? 0.9 : 0.6,
  }));

  const [locationsRes, propertiesRes] = await Promise.all([
    serverPublicFetch<LocationDto[]>('/locations', 3600),
    serverPublicFetch<PropertySummaryDto[]>('/properties?limit=48', 600),
  ]);

  const locationEntries = (locationsRes.data ?? []).map((loc) => ({
    url: `${APP_URL}/locations/${loc.slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: loc.isPopular ? 0.8 : 0.6,
  }));

  const propertyEntries = (propertiesRes.data ?? []).map((prop) => ({
    url: `${APP_URL}/property/${prop.slug}`,
    lastModified: new Date(prop.publishedAt || prop.createdAt),
    changeFrequency: 'weekly' as const,
    priority: 0.75,
  }));

  return [...staticRoutes, ...locationEntries, ...propertyEntries];
}
