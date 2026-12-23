-- PostgreSQL / Supabase Migration Blueprint for SAMPLE TRAVEL
-- Local demo runs on zero-config built-in SQLite (data/sample-travel.db).
-- Use this schema when migrating to PostgreSQL (Supabase, Neon, RDS) in production.

CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS destinations (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  region TEXT NOT NULL CHECK (region IN ('INDIA', 'INTERNATIONAL')),
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  hero_image TEXT NOT NULL,
  best_season TEXT NOT NULL,
  highlights_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS packages (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  destination_id BIGINT NOT NULL REFERENCES destinations(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL,
  duration_days INT NOT NULL,
  duration_nights INT NOT NULL,
  duration_label TEXT NOT NULL,
  base_currency TEXT NOT NULL CHECK (base_currency IN ('INR', 'AED')),
  adult_price_base INT NOT NULL,
  child_price_base INT NOT NULL,
  single_room_supplement_base INT NOT NULL DEFAULT 0,
  hotel_name TEXT NOT NULL,
  hotel_category TEXT NOT NULL,
  hotel_description TEXT NOT NULL DEFAULT '',
  transport_mode TEXT NOT NULL,
  transport_description TEXT NOT NULL DEFAULT '',
  inclusions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  exclusions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  itinerary_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  available_dates_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  gallery_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  max_guests_per_room INT NOT NULL DEFAULT 3,
  category_tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  seats_available INT NOT NULL DEFAULT 16,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookings (
  id BIGSERIAL PRIMARY KEY,
  booking_ref TEXT NOT NULL UNIQUE,
  package_id BIGINT NOT NULL REFERENCES packages(id) ON DELETE RESTRICT,
  user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  travel_date DATE NOT NULL,
  adults INT NOT NULL,
  children INT NOT NULL DEFAULT 0,
  rooms INT NOT NULL DEFAULT 1,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  special_requirements TEXT NOT NULL DEFAULT '',
  base_currency TEXT NOT NULL CHECK (base_currency IN ('INR', 'AED')),
  base_total_amount INT NOT NULL,
  selected_currency TEXT NOT NULL CHECK (selected_currency IN ('INR', 'AED')),
  exchange_rate_used NUMERIC(12,6) NOT NULL,
  display_total_amount INT NOT NULL,
  adult_unit_display INT NOT NULL,
  child_unit_display INT NOT NULL,
  room_supplement_display INT NOT NULL DEFAULT 0,
  booking_status TEXT NOT NULL DEFAULT 'NEW' CHECK (booking_status IN ('NEW', 'CONFIRMED', 'CANCELLED', 'COMPLETED')),
  payment_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (payment_status IN ('PENDING', 'VERIFIED_DEMO', 'FAILED', 'REFUNDED')),
  payment_mode TEXT NOT NULL DEFAULT 'DEMO_SANDBOX',
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id BIGSERIAL PRIMARY KEY,
  booking_id BIGINT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  booking_ref TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_order_id TEXT NOT NULL UNIQUE,
  provider_payment_id TEXT,
  currency TEXT NOT NULL CHECK (currency IN ('INR', 'AED')),
  amount INT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('INITIATED', 'VERIFIED_DEMO', 'FAILED', 'CANCELLED')),
  idempotency_key TEXT NOT NULL UNIQUE,
  raw_meta_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enquiries (
  id BIGSERIAL PRIMARY KEY,
  ref_no TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  destination_interest TEXT NOT NULL DEFAULT 'General Enquiry',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'REPLIED', 'CLOSED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS) on Supabase before launch.
