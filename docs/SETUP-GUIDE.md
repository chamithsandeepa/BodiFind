# BodiFind — Manual External Services Setup Guide

Follow these step-by-step instructions to connect external accounts and start the full stack locally.

## 1. Supabase PostgreSQL + PostGIS (Database)
1. Go to https://supabase.com and create a new project (region closest to Sri Lanka: **Singapore `ap-southeast-1`**).
2. Open **SQL Editor** and run:
   ```sql
   CREATE EXTENSION IF NOT EXISTS postgis;
   ```
3. Go to **Settings → Database → Connection string** and copy:
   - **Transaction pooler** (`DATABASE_URL`, append `?pgbouncer=true&connection_limit=1` if needed).
   - **Direct connection** (`DIRECT_URL`, port `5432`).
4. Paste both into `apps/api/.env`.
5. Run:
   ```bash
   pnpm db:generate
   pnpm db:migrate:deploy
   pnpm db:seed
   ```
   *(Alternative offline option: install/start Docker Desktop and run `docker compose up -d`, then use `postgresql://postgres:bodifind_dev_password@localhost:5432/bodifind?schema=public` for both URLs.)*

## 2. Cloudinary (Property Photos)
1. Create a free account at https://cloudinary.com.
2. From the **Dashboard**, copy:
   - `Cloud Name` → `CLOUDINARY_CLOUD_NAME`
   - `API Key` → `CLOUDINARY_API_KEY`
   - `API Secret` → `CLOUDINARY_API_SECRET`
3. Paste all three into `apps/api/.env` (**never** into `apps/web/.env.local`).

## 3. Resend (Email Verification & Password Resets)
1. Create an account at https://resend.com.
2. Add and verify your sending domain, then create an API key.
3. Paste into `apps/api/.env`:
   - `EMAIL_PROVIDER_API_KEY=re_...`
   - `EMAIL_FROM=BodiFind <no-reply@yourdomain.lk>`
4. *Note:* If left blank during local development, BodiFind logs verification/reset URLs safely to the API console and clearly warns users that no real email was sent.

## 4. Initial Admin Account
Run once with temporary environment variables (PowerShell):
```powershell
$env:ADMIN_BOOTSTRAP_EMAIL="admin@yourdomain.lk"
$env:ADMIN_BOOTSTRAP_PASSWORD="YourStrongPassword123!"
$env:ADMIN_BOOTSTRAP_NAME="Site Admin"
pnpm db:admin
Remove-Item Env:ADMIN_BOOTSTRAP_PASSWORD
```
