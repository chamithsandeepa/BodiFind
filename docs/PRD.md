# BodiFind — Product Requirements Document (PRD)

## Vision
Make finding and advertising boarding rooms, student hostels, working-person hostels, annexes, rental rooms, and guest houses in Sri Lanka transparent, safe, and mobile-friendly.

## Primary Personas
1. **Accommodation Seekers** (university students, interns, working professionals, families): search with real LKR budgets, filter by suitability and facilities, save favourites, contact owners directly, report suspicious listings.
2. **Property Owners**: register, publish listings with up to 12 photos via Cloudinary, manage availability, pause/renew/mark rented, read moderation feedback, view contact-click analytics.
3. **Administrators / Moderators**: review pending listings, approve/reject/request changes/suspend/archive, resolve community reports confidentially, suspend/reactivate accounts, inspect audit logs.

## MVP Scope Exclusions
- No online rent, deposit, or key money payments.
- No fake in-app messaging (direct `tel:` and WhatsApp links only).
- No Redis or Elasticsearch.
- No fake "Verified" badges without a real verification workflow.
- Future Android/iOS apps can consume the exact same `/api/v1` REST backend via Bearer token authentication.
