# apps/api/AGENTS.md

- Global REST prefix is `/api/v1`. Swagger docs mount at `/api/docs` outside production.
- Global guards execute in order: `ThrottlerGuard` → `CsrfOriginGuard` → `JwtAuthGuard` → `RolesGuard`. Annotate public routes explicitly with `@Public()`.
- Validate inputs with `class-validator` DTOs (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`).
- Wrap multi-step DB state changes (status transitions, cover-image updates, token rotation, audit logs) inside `prisma.$transaction`.
- Put all PostGIS SQL in `src/database/spatial-properties.repository.ts` using parameterized tagged templates only.
- Never hardcode admin passwords or secrets; use `prisma/create-admin.ts` reading `ADMIN_BOOTSTRAP_*` env vars.
- Log admin actions to `admin_audit_logs` and listing status transitions to `property_status_history`.
