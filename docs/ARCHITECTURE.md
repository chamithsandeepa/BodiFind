# BodiFind — Architecture Overview

## Monorepo Layout
- `apps/web`: Next.js 15 App Router frontend (public marketplace, auth flows, owner dashboard, admin dashboard).
- `apps/api`: NestJS 10 modular monolith REST API (`/api/v1`).
- `packages/contracts`: Shared TypeScript enums, DTO types, Zod schemas, state-machine transition rules, and Sri Lankan formatting/URL helpers.
- `packages/ui`: Shared CSS design tokens and accessible UI primitives.
- `packages/config`: Shared TypeScript configuration presets.

## Backend Modules (`apps/api/src/modules`)
`health`, `auth`, `users`, `locations`, `facilities`, `search`, `properties`, `property-images`, `favourites`, `reports`, `moderation`, `analytics`.

## Key Flows
1. **Browser Auth**: HttpOnly `bf_access_token` (15m) + rotating `bf_refresh_token` (7d, scoped to `/api/v1/auth`) with `Origin` CSRF validation and token-family reuse detection.
2. **Mobile Auth**: Future mobile apps send `X-Client-Type: mobile` and receive short-lived Bearer access + refresh tokens.
3. **Image Upload**: Owner calls `POST /owner/properties/:id/images/signature` → uploads directly to Cloudinary → calls `POST /owner/properties/:id/images/confirm` → API verifies asset against Cloudinary before inserting DB record.
4. **Search & Spatial Filtering**: Prisma filters combined with parameterized PostGIS `ST_DWithin` / `ST_Distance` via `SpatialPropertiesRepository`.
