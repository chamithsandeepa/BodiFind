# apps/web/AGENTS.md

- Use Next.js App Router (`src/app/`). Server Components for public SEO pages (`/`, `/property/[slug]`, `/locations/[slug]`); Client Components for interactive forms, filters, dashboards, and auth state.
- Use `apiFetch` (`src/lib/api.ts`) with `credentials: 'include'` for authenticated client calls. Never store JWTs in `localStorage`.
- Use `serverPublicFetch` only for unauthenticated public data. Never cache private dashboard routes.
- Maintain responsive layouts across 360px, 390px, 768px, 1024px, and 1440px with zero horizontal overflow.
- Preserve emerald-green (`#059669`) visual tokens from `@bodifind/ui/tokens.css`.
- Always provide loading skeletons, empty states, error alerts, and accessible labels.
- Never send Cloudinary API secrets to the browser. Always request signed parameters from `/api/v1/owner/properties/:id/images/signature`.
