# BodiFind — Testing Strategy

## Layers
1. **Backend Unit Tests** (`apps/api/src/common/guards/business-rules.spec.ts`): LKR formatting, phone/WhatsApp URL encoding, slug generation, Zod validation for rent/deposit/rooms, image limits, property & report status transitions, `RolesGuard` RBAC, and `PropertiesService` ownership isolation.
2. **Backend Integration/E2E Tests** (`apps/api/test/app.e2e-spec.ts`): Bootstraps NestJS `AppModule` via Supertest to verify auth guards (`401`), validation rejection (`400`), and public contract endpoints.
3. **Frontend Component Tests** (`apps/web/src/components/property-card.test.tsx`): Vitest + Testing Library verifying card rendering and badges.
4. **Browser E2E Smoke & Responsive Checks** (`apps/web/e2e/marketplace.spec.ts`): Playwright checks across 360px, 390px, 768px, 1024px, and 1440px viewports for overflow, search URL filter routing, and protected route guards.

## Commands
```bash
pnpm --filter @bodifind/api test
pnpm --filter @bodifind/api test:e2e
pnpm --filter @bodifind/web test:ui
pnpm --filter @bodifind/web test:e2e
```
