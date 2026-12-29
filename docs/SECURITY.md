# BodiFind — Security Architecture

- **Password Hashing**: Argon2id (`memoryCost: 19456`, `timeCost: 2`, `parallelism: 1`).
- **Session Management**: Short-lived JWT access token (`15m`) + opaque CSPRNG refresh tokens hashed with SHA-256 in `refresh_tokens`, rotated on every refresh with family-wide reuse revocation.
- **Cookie Security**: `HttpOnly`, `SameSite=Lax`, `Secure` in production. No auth tokens stored in `localStorage`.
- **CSRF Defense**: `CsrfOriginGuard` verifies `Origin`/`Referer` against `WEB_ORIGIN` allowlist for state-changing cookie-authenticated requests.
- **RBAC & Ownership**: Server-side `RolesGuard` + explicit `property.ownerId === user.id` ownership assertions on all owner endpoints.
- **Upload Security**: Constrained signed Cloudinary uploads (`jpg`, `jpeg`, `png`, `webp`, max 8 MB, max 12 active images), server-side verification against Cloudinary API before saving, DB trigger & partial unique cover index.
- **Privacy**: Exact residential house numbers kept private by default; reporter identity never exposed to owners.
- **Hardening**: `helmet`, Next.js security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`), strict CORS allowlist, `@nestjs/throttler` rate limiting, `X-Request-Id` tracing, safe global exception filter, Zod env validation at startup.
