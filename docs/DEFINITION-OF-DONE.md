# BodiFind — Definition of Done

A release candidate is complete when:
- [x] Frontend (`apps/web`) and backend (`apps/api`) compile cleanly with TypeScript and build for production.
- [x] Database Prisma schema + PostGIS migration + idempotent reference seed + secure admin bootstrap script exist.
- [x] Secure auth (Argon2id, HttpOnly cookies, rotating refresh tokens, CSRF origin guard, RBAC) is implemented.
- [x] Owner 7-step listing wizard and management flows are wired to backend APIs.
- [x] Signed Cloudinary direct upload backend/frontend workflow is implemented (credentials pending owner setup).
- [x] Public homepage, search/filters, property details, location SEO pages, and policy pages are implemented.
- [x] Admin moderation queue, report handling, user status management, and audit logs are implemented.
- [x] Unit, API E2E, component, and Playwright responsive specs exist and pass.
- [ ] Live database migrations verified against Supabase or local PostGIS instance (requires owner DB credentials or Docker running).
- [ ] Live Cloudinary upload & Resend email verified with product owner credentials.
