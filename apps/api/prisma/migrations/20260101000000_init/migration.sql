-- BodiFind Initial Schema Migration
-- Includes PostGIS extension, all core marketplace tables, constraints,
-- spatial GiST indexes, partial unique cover-image index, and max-images trigger.

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enums
CREATE TYPE "UserRole" AS ENUM ('SEEKER', 'OWNER', 'ADMIN');
CREATE TYPE "AccountStatus" AS ENUM ('ACTIVE', 'PENDING_VERIFICATION', 'SUSPENDED', 'DELETED');
CREATE TYPE "PropertyType" AS ENUM ('BOARDING_ROOM', 'STUDENT_HOSTEL', 'WORKING_HOSTEL', 'ANNEX', 'RENTAL_ROOM', 'GUEST_HOUSE', 'OTHER');
CREATE TYPE "RoomType" AS ENUM ('SINGLE', 'DOUBLE', 'SHARED', 'STUDIO', 'WHOLE_UNIT', 'OTHER');
CREATE TYPE "GenderSuitability" AS ENUM ('ANY', 'MALE_ONLY', 'FEMALE_ONLY', 'FAMILY', 'STUDENTS_ONLY', 'WORKING_PROFESSIONALS');
CREATE TYPE "AvailabilityStatus" AS ENUM ('AVAILABLE', 'LIMITED', 'UNAVAILABLE', 'RENTED');
CREATE TYPE "PropertyStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'REJECTED', 'PAUSED', 'EXPIRED', 'RENTED', 'SUSPENDED', 'DELETED');
CREATE TYPE "ReportStatus" AS ENUM ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED');
CREATE TYPE "ReportReason" AS ENUM ('FAKE_LISTING', 'WRONG_PRICE', 'UNAVAILABLE', 'SCAM_OR_FRAUD', 'INAPPROPRIATE_CONTENT', 'DUPLICATE_LISTING', 'WRONG_LOCATION', 'OTHER');
CREATE TYPE "ImageStatus" AS ENUM ('PENDING', 'ACTIVE', 'REMOVED', 'FAILED');
CREATE TYPE "BathroomType" AS ENUM ('ATTACHED', 'SHARED', 'BOTH');
CREATE TYPE "FurnishingStatus" AS ENUM ('UNFURNISHED', 'SEMI_FURNISHED', 'FURNISHED');
CREATE TYPE "MealOption" AS ENUM ('NOT_PROVIDED', 'OPTIONAL', 'INCLUDED');
CREATE TYPE "ParkingOption" AS ENUM ('NONE', 'BIKE', 'CAR', 'BOTH');
CREATE TYPE "LocationType" AS ENUM ('PROVINCE', 'DISTRICT', 'CITY');
CREATE TYPE "VerificationTokenType" AS ENUM ('EMAIL_VERIFICATION', 'PASSWORD_RESET');
CREATE TYPE "ContactChannel" AS ENUM ('PHONE', 'WHATSAPP');

-- Users
CREATE TABLE "users" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "email" VARCHAR(160) NOT NULL,
  "password_hash" TEXT NOT NULL,
  "full_name" VARCHAR(120) NOT NULL,
  "phone" VARCHAR(30),
  "role" "UserRole" NOT NULL DEFAULT 'SEEKER',
  "status" "AccountStatus" NOT NULL DEFAULT 'PENDING_VERIFICATION',
  "email_verified_at" TIMESTAMPTZ(6),
  "last_login_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE INDEX "users_role_status_idx" ON "users"("role", "status");
CREATE INDEX "users_created_at_idx" ON "users"("created_at");

-- Owner Profiles
CREATE TABLE "owner_profiles" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "business_name" VARCHAR(120),
  "whatsapp_number" VARCHAR(30),
  "bio" VARCHAR(500),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "owner_profiles_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "owner_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "owner_profiles_user_id_key" ON "owner_profiles"("user_id");

-- Locations
CREATE TABLE "locations" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" VARCHAR(100) NOT NULL,
  "slug" VARCHAR(120) NOT NULL,
  "type" "LocationType" NOT NULL,
  "parent_id" UUID,
  "latitude" DOUBLE PRECISION,
  "longitude" DOUBLE PRECISION,
  "center_point" geography(Point, 4326),
  "is_popular" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "locations_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "locations_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "locations_slug_key" ON "locations"("slug");
CREATE INDEX "locations_type_is_popular_idx" ON "locations"("type", "is_popular");
CREATE INDEX "locations_parent_id_idx" ON "locations"("parent_id");
CREATE INDEX "locations_name_idx" ON "locations"("name");
CREATE INDEX "locations_center_point_gist_idx" ON "locations" USING GIST ("center_point");

-- Properties
CREATE TABLE "properties" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "owner_id" UUID NOT NULL,
  "location_id" UUID NOT NULL,
  "slug" VARCHAR(160) NOT NULL,
  "title" VARCHAR(140) NOT NULL,
  "description" TEXT NOT NULL,
  "property_type" "PropertyType" NOT NULL,
  "room_type" "RoomType" NOT NULL,
  "monthly_rent_lkr" INTEGER NOT NULL,
  "deposit_lkr" INTEGER,
  "additional_charges" VARCHAR(400),
  "public_address_note" VARCHAR(220) NOT NULL,
  "latitude" DOUBLE PRECISION,
  "longitude" DOUBLE PRECISION,
  "location_point" geography(Point, 4326),
  "gender_suitability" "GenderSuitability" NOT NULL DEFAULT 'ANY',
  "available_rooms" INTEGER NOT NULL DEFAULT 1,
  "availability_status" "AvailabilityStatus" NOT NULL DEFAULT 'AVAILABLE',
  "bathroom_type" "BathroomType" NOT NULL DEFAULT 'ATTACHED',
  "furnishing" "FurnishingStatus" NOT NULL DEFAULT 'SEMI_FURNISHED',
  "meals" "MealOption" NOT NULL DEFAULT 'NOT_PROVIDED',
  "parking" "ParkingOption" NOT NULL DEFAULT 'NONE',
  "minimum_stay_months" INTEGER,
  "house_rules" TEXT,
  "contact_phone" VARCHAR(30),
  "whatsapp_number" VARCHAR(30),
  "status" "PropertyStatus" NOT NULL DEFAULT 'DRAFT',
  "moderation_note" TEXT,
  "last_confirmed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "published_at" TIMESTAMPTZ(6),
  "expires_at" TIMESTAMPTZ(6),
  "is_featured" BOOLEAN NOT NULL DEFAULT false,
  "view_count" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "properties_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "properties_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "properties_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "properties_monthly_rent_positive_chk" CHECK ("monthly_rent_lkr" > 0),
  CONSTRAINT "properties_deposit_non_negative_chk" CHECK ("deposit_lkr" IS NULL OR "deposit_lkr" >= 0),
  CONSTRAINT "properties_available_rooms_non_negative_chk" CHECK ("available_rooms" >= 0),
  CONSTRAINT "properties_minimum_stay_positive_chk" CHECK ("minimum_stay_months" IS NULL OR "minimum_stay_months" >= 1)
);
CREATE UNIQUE INDEX "properties_slug_key" ON "properties"("slug");
CREATE INDEX "properties_status_availability_status_expires_at_idx" ON "properties"("status", "availability_status", "expires_at");
CREATE INDEX "properties_location_id_status_idx" ON "properties"("location_id", "status");
CREATE INDEX "properties_property_type_status_idx" ON "properties"("property_type", "status");
CREATE INDEX "properties_room_type_status_idx" ON "properties"("room_type", "status");
CREATE INDEX "properties_gender_suitability_status_idx" ON "properties"("gender_suitability", "status");
CREATE INDEX "properties_monthly_rent_lkr_idx" ON "properties"("monthly_rent_lkr");
CREATE INDEX "properties_owner_id_status_idx" ON "properties"("owner_id", "status");
CREATE INDEX "properties_created_at_idx" ON "properties"("created_at" DESC);
CREATE INDEX "properties_published_at_idx" ON "properties"("published_at" DESC);
CREATE INDEX "properties_location_point_gist_idx" ON "properties" USING GIST ("location_point");

-- Property Images
CREATE TABLE "property_images" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "property_id" UUID NOT NULL,
  "public_id" VARCHAR(255) NOT NULL,
  "secure_url" VARCHAR(500) NOT NULL,
  "width" INTEGER NOT NULL,
  "height" INTEGER NOT NULL,
  "bytes" INTEGER NOT NULL,
  "format" VARCHAR(16) NOT NULL,
  "alt_text" VARCHAR(200),
  "is_cover" BOOLEAN NOT NULL DEFAULT false,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "status" "ImageStatus" NOT NULL DEFAULT 'ACTIVE',
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "property_images_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "property_images_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "property_images_bytes_limit_chk" CHECK ("bytes" > 0 AND "bytes" <= 8388608),
  CONSTRAINT "property_images_format_chk" CHECK ("format" IN ('jpg', 'jpeg', 'png', 'webp'))
);
CREATE UNIQUE INDEX "property_images_public_id_key" ON "property_images"("public_id");
CREATE INDEX "property_images_property_id_status_sort_order_idx" ON "property_images"("property_id", "status", "sort_order");
-- Database guarantee: at most ONE active cover image per property
CREATE UNIQUE INDEX "property_images_one_active_cover_per_property_uidx"
  ON "property_images"("property_id")
  WHERE "is_cover" = true AND "status" = 'ACTIVE';

-- Database guarantee: maximum 12 active images per property
CREATE OR REPLACE FUNCTION enforce_max_active_property_images()
RETURNS TRIGGER AS $$
DECLARE
  active_count INTEGER;
BEGIN
  IF NEW.status = 'ACTIVE' THEN
    SELECT COUNT(*) INTO active_count
    FROM property_images
    WHERE property_id = NEW.property_id
      AND status = 'ACTIVE'
      AND id <> NEW.id;
    IF active_count >= 12 THEN
      RAISE EXCEPTION 'Maximum of 12 active images allowed per property';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_enforce_max_active_property_images
BEFORE INSERT OR UPDATE OF status ON "property_images"
FOR EACH ROW EXECUTE FUNCTION enforce_max_active_property_images();

-- Facilities
CREATE TABLE "facilities" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" VARCHAR(80) NOT NULL,
  "slug" VARCHAR(80) NOT NULL,
  "icon" VARCHAR(40) NOT NULL DEFAULT 'check',
  "category" VARCHAR(40) NOT NULL DEFAULT 'General',
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "facilities_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "facilities_name_key" ON "facilities"("name");
CREATE UNIQUE INDEX "facilities_slug_key" ON "facilities"("slug");

-- Property Facilities
CREATE TABLE "property_facilities" (
  "property_id" UUID NOT NULL,
  "facility_id" UUID NOT NULL,
  CONSTRAINT "property_facilities_pkey" PRIMARY KEY ("property_id", "facility_id"),
  CONSTRAINT "property_facilities_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "property_facilities_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facilities"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "property_facilities_facility_id_idx" ON "property_facilities"("facility_id");

-- Favourites
CREATE TABLE "favourites" (
  "user_id" UUID NOT NULL,
  "property_id" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "favourites_pkey" PRIMARY KEY ("user_id", "property_id"),
  CONSTRAINT "favourites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "favourites_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "favourites_property_id_idx" ON "favourites"("property_id");

-- Property Reports
CREATE TABLE "property_reports" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "property_id" UUID NOT NULL,
  "reporter_id" UUID,
  "reason" "ReportReason" NOT NULL,
  "description" VARCHAR(1000) NOT NULL,
  "status" "ReportStatus" NOT NULL DEFAULT 'OPEN',
  "admin_notes" VARCHAR(1500),
  "reviewed_by" UUID,
  "reviewed_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "property_reports_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "property_reports_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "property_reports_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "property_reports_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "property_reports_status_created_at_idx" ON "property_reports"("status", "created_at" DESC);
CREATE INDEX "property_reports_property_id_idx" ON "property_reports"("property_id");

-- Property Status History
CREATE TABLE "property_status_history" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "property_id" UUID NOT NULL,
  "actor_id" UUID NOT NULL,
  "from_status" "PropertyStatus",
  "to_status" "PropertyStatus" NOT NULL,
  "reason" VARCHAR(1000),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "property_status_history_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "property_status_history_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "property_status_history_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "property_status_history_property_id_created_at_idx" ON "property_status_history"("property_id", "created_at" DESC);

-- Admin Audit Logs
CREATE TABLE "admin_audit_logs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "actor_id" UUID NOT NULL,
  "action" VARCHAR(80) NOT NULL,
  "entity_type" VARCHAR(50) NOT NULL,
  "entity_id" VARCHAR(100) NOT NULL,
  "reason" VARCHAR(1000),
  "metadata" JSONB,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "admin_audit_logs_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "admin_audit_logs_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "admin_audit_logs_entity_type_entity_id_idx" ON "admin_audit_logs"("entity_type", "entity_id");
CREATE INDEX "admin_audit_logs_actor_id_created_at_idx" ON "admin_audit_logs"("actor_id", "created_at" DESC);
CREATE INDEX "admin_audit_logs_created_at_idx" ON "admin_audit_logs"("created_at" DESC);

-- Refresh Tokens
CREATE TABLE "refresh_tokens" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "family_id" UUID NOT NULL,
  "token_hash" TEXT NOT NULL,
  "expires_at" TIMESTAMPTZ(6) NOT NULL,
  "revoked_at" TIMESTAMPTZ(6),
  "replaced_by" UUID,
  "user_agent" VARCHAR(300),
  "ip_address" VARCHAR(64),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");
CREATE INDEX "refresh_tokens_user_id_revoked_at_idx" ON "refresh_tokens"("user_id", "revoked_at");
CREATE INDEX "refresh_tokens_family_id_idx" ON "refresh_tokens"("family_id");

-- Verification Tokens
CREATE TABLE "verification_tokens" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "type" "VerificationTokenType" NOT NULL,
  "token_hash" TEXT NOT NULL,
  "expires_at" TIMESTAMPTZ(6) NOT NULL,
  "used_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "verification_tokens_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "verification_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "verification_tokens_token_hash_key" ON "verification_tokens"("token_hash");
CREATE INDEX "verification_tokens_user_id_type_idx" ON "verification_tokens"("user_id", "type");

-- Property Contact Events (analytics)
CREATE TABLE "property_contact_events" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "property_id" UUID NOT NULL,
  "channel" "ContactChannel" NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "property_contact_events_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "property_contact_events_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "property_contact_events_property_id_created_at_idx" ON "property_contact_events"("property_id", "created_at" DESC);
