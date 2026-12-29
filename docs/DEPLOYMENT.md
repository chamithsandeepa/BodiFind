# BodiFind — Deployment Guide

> Do not deploy to production or purchase domains without product owner approval.

## Recommended Targets
- **Database**: Supabase PostgreSQL (enable `postgis` extension via SQL Editor: `CREATE EXTENSION IF NOT EXISTS postgis;`).
- **Backend API (`apps/api`)**: Render, Railway, Fly.io, or containerized Node 22 host running `pnpm --filter @bodifind/api build` and `node apps/api/dist/main.js`.
- **Frontend (`apps/web`)**: Vercel or Node 22 host with Root Directory `apps/web` (or monorepo build via Turborepo).
- **Images**: Cloudinary.
- **Email**: Resend (with verified sending domain).

## Production Environment Checklist
1. Set `NODE_ENV=production`, `COOKIE_SECURE=true`, and exact HTTPS `WEB_ORIGIN` (e.g. `https://bodifind.lk`).
2. Generate unique 48-byte random secrets for `AUTH_ACCESS_TOKEN_SECRET` and `AUTH_REFRESH_TOKEN_SECRET`.
3. Configure `DATABASE_URL` (pooled) and `DIRECT_URL` (direct port 5432).
4. Run `pnpm db:migrate:deploy`, `pnpm db:seed`, and one-time `pnpm db:admin` (then unset `ADMIN_BOOTSTRAP_PASSWORD`).
5. Set `CLOUDINARY_*`, `EMAIL_PROVIDER_API_KEY`, `EMAIL_FROM`, and optionally `SENTRY_DSN`.
6. Set `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_API_URL` on `apps/web`.
7. Verify `GET /api/v1/health` returns `database.connected: true`, `database.postgis: true`, and `integrations` as `configured`.
