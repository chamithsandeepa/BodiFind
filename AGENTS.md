# AGENTS.md — BodiFind Monorepo Instructions

## Architecture Rules
- Approved stack: Next.js (App Router), React, TypeScript, Tailwind CSS, NestJS REST API (`/api/v1`), PostgreSQL + PostGIS, Prisma ORM, pnpm workspaces + Turborepo. Do not introduce Redis, Elasticsearch, or microservices without explicit approval.
- Modular monolith backend in `apps/api`; separate frontend in `apps/web`.
- Share enums, Zod schemas, business transition rules, DTO types, and LKR/phone utilities via `@bodifind/contracts`.
- Share design tokens and UI primitives via `@bodifind/ui`.

## Non-Negotiable Product & Security Rules
- Never expose password hashes, JWT/refresh secrets, Cloudinary API secrets, or DB credentials.
- Never publish listings directly without `ADMIN` approval (`status = 'APPROVED'`).
- Never return `DRAFT`, `PENDING_REVIEW`, `CHANGES_REQUESTED`, `REJECTED`, `PAUSED`, `EXPIRED`, `RENTED`, `SUSPENDED`, or `DELETED` listings in public search.
- Never display fake verified badges or fake production listings.
- Never expose exact private residential addresses by default.
- Never disclose reporter identity to property owners.
- Always use parameterized SQL (`Prisma.sql` / `$queryRaw` tagged templates) for PostGIS queries.
- Never store long-lived auth tokens in `localStorage`. Use HttpOnly cookies for web and optional Bearer tokens for mobile clients.
- Always verify ownership (`property.ownerId === user.id`) and RBAC server-side.
- Keep `pnpm typecheck`, `pnpm build`, and tests passing after edits.
