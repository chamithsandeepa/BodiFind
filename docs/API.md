# BodiFind — REST API Reference (`/api/v1`)

Interactive OpenAPI/Swagger documentation is available at `http://localhost:4000/api/docs` outside production.

## Auth
- `POST /auth/register` — Register seeker or owner (`SEEKER` | `OWNER`)
- `POST /auth/login` — Sign in
- `POST /auth/refresh` — Rotate refresh token
- `POST /auth/logout` — Revoke session family & clear cookies
- `POST /auth/forgot-password` — Prepare password reset token
- `POST /auth/reset-password` — Consume reset token & revoke active sessions
- `POST /auth/verify-email` — Consume email verification token
- `POST /auth/resend-verification` — Resend verification link (authenticated)

## Profile & Favourites
- `GET /me`, `PATCH /me`
- `GET /me/favourites`, `PUT /me/favourites/:propertyId`, `DELETE /me/favourites/:propertyId`

## Public Discovery
- `GET /health`
- `GET /properties` — Search/filter/sort/paginate approved active listings
- `GET /properties/:slug` — Public listing details + similar listings
- `POST /properties/:id/contact-event` — Track anonymous call/WhatsApp click
- `POST /properties/:id/reports` — Report a listing
- `GET /locations`, `GET /locations/:slug`
- `GET /property-types`, `GET /facilities`

## Owner (`ROLE: OWNER`, ownership enforced)
- `GET /owner/properties/summary`
- `GET /owner/analytics`
- `GET /owner/properties`, `POST /owner/properties`
- `GET /owner/properties/:id`, `PATCH /owner/properties/:id`, `DELETE /owner/properties/:id`
- `POST /owner/properties/:id/submit`, `pause`, `renew`, `availability`
- `POST /owner/properties/:id/images/signature`
- `POST /owner/properties/:id/images/confirm`
- `PATCH /owner/properties/:id/images/order`
- `DELETE /owner/properties/:id/images/:imageId`

## Admin (`ROLE: ADMIN`, audit logged)
- `GET /admin/overview`
- `GET /admin/properties`, `GET /admin/properties/:id`
- `POST /admin/properties/:id/approve`, `reject`, `request-changes`, `suspend`, `archive`
- `GET /admin/reports`, `PATCH /admin/reports/:id`
- `GET /admin/users`, `PATCH /admin/users/:id/status`
- `GET /admin/audit-logs`
