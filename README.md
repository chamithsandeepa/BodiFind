# BodiFind — Sri Lankan Boarding & Accommodation Marketplace

BodiFind is a full-stack, responsive web marketplace designed for Sri Lanka where property owners can advertise boarding rooms, student hostels, working-person hostels, annexes, rental rooms, and guest houses, and seekers can discover moderated listings with transparent LKR pricing.

## Tech Stack

- **Monorepo**: `pnpm` workspaces + Turborepo
- **Frontend (`apps/web`)**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, React Hook Form, Zod, Lucide Icons
- **Backend (`apps/api`)**: NestJS 10, TypeScript, REST API (`/api/v1`), Swagger/OpenAPI (`/api/docs`), `class-validator`, Argon2id, HttpOnly JWT + rotating refresh tokens
- **Database**: PostgreSQL + PostGIS via Prisma ORM (with parameterized SQL for spatial queries)
- **Shared Packages**: `@bodifind/contracts`, `@bodifind/ui`, `@bodifind/config`
- **External Integrations**: Supabase PostgreSQL/PostGIS, Cloudinary (signed direct image uploads), Resend (transactional email; safe dev-console mode when unconfigured)

## Prerequisites

- Node.js `>= 20.0.0` (tested with Node 22)
- `pnpm >= 9.0.0` (`npm install -g pnpm`)
- PostgreSQL 15+ with PostGIS extension (Supabase project or local `docker compose up -d`)

## Installation

```bash
pnpm install
```

## Environment Configuration

Copy `.env.example` to `apps/api/.env` and create `apps/web/.env.local` (placeholders only — never commit real secrets):

```bash
# Backend: apps/api/.env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/bodifind?schema=public
DIRECT_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/bodifind?schema=public
AUTH_ACCESS_TOKEN_SECRET=<at-least-32-random-chars>
AUTH_REFRESH_TOKEN_SECRET=<at-least-32-random-chars>
WEB_ORIGIN=http://localhost:3000

# Frontend: apps/web/.env.local
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

See [docs/SETUP-GUIDE.md](docs/SETUP-GUIDE.md) for step-by-step Supabase, Cloudinary, and Resend instructions.

## Database Setup, Migrations & Seeds

```bash
# Optional local PostgreSQL + PostGIS via Docker
docker compose up -d

# Generate Prisma Client
pnpm db:generate

# Run migrations
pnpm db:migrate:deploy   # or: pnpm db:migrate for local migration dev

# Seed Sri Lankan locations (provinces, districts, cities) & facilities
pnpm db:seed

# Securely bootstrap initial admin account (reads ADMIN_BOOTSTRAP_* from env)
pnpm db:admin
```

## Development

```bash
# Run both web (http://localhost:3000) and api (http://localhost:4000/api/v1)
pnpm dev

# Or run individually
pnpm dev:api
pnpm dev:web
```

API Swagger docs (development/non-production): `http://localhost:4000/api/docs`.

## Testing, Typecheck & Build

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm --filter @bodifind/web test:ui
pnpm --filter @bodifind/web test:e2e
pnpm build
```

## Documentation Index

- [Setup Guide](docs/SETUP-GUIDE.md)
- [Product Requirements (PRD)](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database & PostGIS](docs/DATABASE.md)
- [API Reference](docs/API.md)
- [Security Architecture](docs/SECURITY.md)
- [Testing Strategy](docs/TESTING.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Definition of Done](docs/DEFINITION-OF-DONE.md)
