# BodiFind — Database & PostGIS Design

## Core Entities (`apps/api/prisma/schema.prisma`)
1. `users` — accounts (`SEEKER`, `OWNER`, `ADMIN`), Argon2id password hash, status (`ACTIVE`, `PENDING_VERIFICATION`, `SUSPENDED`, `DELETED`).
2. `owner_profiles` — optional business name, WhatsApp number, bio.
3. `locations` — Sri Lankan hierarchy (`PROVINCE` → `DISTRICT` → `CITY`) with `center_point geography(Point, 4326)` + GiST index.
4. `properties` — listings with `location_point geography(Point, 4326)` + GiST index, strict lifecycle status, rent/deposit/room-count CHECK constraints.
5. `property_images` — Cloudinary metadata, partial unique index enforcing at most ONE active cover image per property, PL/pgSQL trigger enforcing max 12 active images per property.
6. `facilities` & `property_facilities` — searchable amenities.
7. `favourites` — composite PK `(user_id, property_id)` preventing duplicates.
8. `property_reports` — moderation queue entries (`reporter_id` kept private).
9. `property_status_history` — chronological listing lifecycle trail.
10. `admin_audit_logs` — immutable trail of admin operations.
11. Supporting tables: `refresh_tokens`, `verification_tokens`, `property_contact_events`.

## Migrations
Initial migration lives at `apps/api/prisma/migrations/20260101000000_init/migration.sql` and enables `postgis` and `pgcrypto`.
Run with: `pnpm db:migrate:deploy`.

## Query Performance Review
For slow spatial or filter queries in production, review using `EXPLAIN ANALYZE` against realistic data volumes, paying attention to:
- `properties_status_availability_status_expires_at_idx`
- `properties_location_point_gist_idx`
- `properties_monthly_rent_lkr_idx`
