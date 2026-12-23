import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { SEED_DESTINATIONS, SEED_PACKAGES } from "./seed-data";
import { calculateBookingPrice } from "./currency";
import type {
  Booking,
  BookingStatus,
  CurrencyCode,
  DashboardStats,
  Destination,
  Enquiry,
  EnquiryStatus,
  ItineraryDay,
  PaymentRecord,
  PaymentStatus,
  RegionType,
  TravelPackage,
} from "./types";

// On Vercel serverless functions, process.cwd() (/var/task) is read-only.
// Fall back to os.tmpdir() (/tmp) for demo deployments unless SQLITE_DB_PATH is set.
// Note: /tmp is ephemeral; migrate to PostgreSQL (supabase/schema.sql) for persistent production data.
const DB_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "sample-travel")
  : path.join(process.cwd(), "data");
const DB_PATH = process.env.SQLITE_DB_PATH
  ? path.resolve(process.env.SQLITE_DB_PATH)
  : path.join(DB_DIR, "sample-travel.db");

let dbInstance: DatabaseSync | null = null;
let initialized = false;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec("PRAGMA journal_mode = WAL;");
    dbInstance.exec("PRAGMA foreign_keys = ON;");
  }
  if (!initialized) {
    initSchemaAndSeed(dbInstance);
    initialized = true;
  }
  return dbInstance;
}

function initSchemaAndSeed(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('admin', 'customer')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS destinations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      country TEXT NOT NULL,
      region TEXT NOT NULL CHECK(region IN ('INDIA', 'INTERNATIONAL')),
      tagline TEXT NOT NULL,
      description TEXT NOT NULL,
      hero_image TEXT NOT NULL,
      best_season TEXT NOT NULL,
      highlights_json TEXT NOT NULL DEFAULT '[]',
      featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE RESTRICT,
      title TEXT NOT NULL,
      short_description TEXT NOT NULL,
      full_description TEXT NOT NULL,
      duration_days INTEGER NOT NULL,
      duration_nights INTEGER NOT NULL,
      duration_label TEXT NOT NULL,
      base_currency TEXT NOT NULL CHECK(base_currency IN ('INR', 'AED')),
      adult_price_base INTEGER NOT NULL,
      child_price_base INTEGER NOT NULL,
      single_room_supplement_base INTEGER NOT NULL DEFAULT 0,
      hotel_name TEXT NOT NULL,
      hotel_category TEXT NOT NULL,
      hotel_description TEXT NOT NULL DEFAULT '',
      transport_mode TEXT NOT NULL,
      transport_description TEXT NOT NULL DEFAULT '',
      inclusions_json TEXT NOT NULL DEFAULT '[]',
      exclusions_json TEXT NOT NULL DEFAULT '[]',
      itinerary_json TEXT NOT NULL DEFAULT '[]',
      available_dates_json TEXT NOT NULL DEFAULT '[]',
      gallery_json TEXT NOT NULL DEFAULT '[]',
      max_guests_per_room INTEGER NOT NULL DEFAULT 3,
      category_tags_json TEXT NOT NULL DEFAULT '[]',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_popular INTEGER NOT NULL DEFAULT 0,
      is_available INTEGER NOT NULL DEFAULT 1,
      seats_available INTEGER NOT NULL DEFAULT 16,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_ref TEXT NOT NULL UNIQUE,
      package_id INTEGER NOT NULL REFERENCES packages(id) ON DELETE RESTRICT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      travel_date TEXT NOT NULL,
      adults INTEGER NOT NULL,
      children INTEGER NOT NULL DEFAULT 0,
      rooms INTEGER NOT NULL DEFAULT 1,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      special_requirements TEXT NOT NULL DEFAULT '',
      base_currency TEXT NOT NULL CHECK(base_currency IN ('INR', 'AED')),
      base_total_amount INTEGER NOT NULL,
      selected_currency TEXT NOT NULL CHECK(selected_currency IN ('INR', 'AED')),
      exchange_rate_used REAL NOT NULL,
      display_total_amount INTEGER NOT NULL,
      adult_unit_display INTEGER NOT NULL,
      child_unit_display INTEGER NOT NULL,
      room_supplement_display INTEGER NOT NULL DEFAULT 0,
      booking_status TEXT NOT NULL DEFAULT 'NEW' CHECK(booking_status IN ('NEW', 'CONFIRMED', 'CANCELLED', 'COMPLETED')),
      payment_status TEXT NOT NULL DEFAULT 'PENDING' CHECK(payment_status IN ('PENDING', 'VERIFIED_DEMO', 'FAILED', 'REFUNDED')),
      payment_mode TEXT NOT NULL DEFAULT 'DEMO_SANDBOX',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      booking_ref TEXT NOT NULL,
      provider TEXT NOT NULL,
      provider_order_id TEXT NOT NULL UNIQUE,
      provider_payment_id TEXT,
      currency TEXT NOT NULL CHECK(currency IN ('INR', 'AED')),
      amount INTEGER NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('INITIATED', 'VERIFIED_DEMO', 'FAILED', 'CANCELLED')),
      idempotency_key TEXT NOT NULL UNIQUE,
      raw_meta_json TEXT NOT NULL DEFAULT '{}',
      verified_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ref_no TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      destination_interest TEXT NOT NULL DEFAULT 'General Enquiry',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'NEW' CHECK(status IN ('NEW', 'REPLIED', 'CLOSED')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_packages_dest ON packages(destination_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_ref ON bookings(booking_ref);
    CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(booking_status);
    CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(booking_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_hash ON sessions(token_hash);
  `);

  // Seed default demo admin account if none exists
  const adminCount = db
    .prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'")
    .get() as { count: number };

  if (adminCount.count === 0) {
    const adminEmail = process.env.DEMO_ADMIN_EMAIL || "admin@gmail.com";
    const adminPassword = process.env.DEMO_ADMIN_PASSWORD || "admin123";
    db.prepare(
      "INSERT INTO users (email, password_hash, full_name, role) VALUES (?, ?, ?, 'admin')"
    ).run(adminEmail, hashPassword(adminPassword), "Demo Operations Manager");
  }

  // Seed destinations
  const destCount = db.prepare("SELECT COUNT(*) AS count FROM destinations").get() as {
    count: number;
  };
  if (destCount.count === 0) {
    const insertDest = db.prepare(`
      INSERT INTO destinations (slug, name, country, region, tagline, description, hero_image, best_season, highlights_json, featured, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const d of SEED_DESTINATIONS) {
      insertDest.run(
        d.slug,
        d.name,
        d.country,
        d.region,
        d.tagline,
        d.description,
        d.hero_image,
        d.best_season,
        JSON.stringify(d.highlights),
        d.featured ? 1 : 0,
        d.sort_order
      );
    }
  }

  // Seed packages
  const pkgCount = db.prepare("SELECT COUNT(*) AS count FROM packages").get() as {
    count: number;
  };
  if (pkgCount.count === 0) {
    const getDestId = db.prepare("SELECT id FROM destinations WHERE slug = ?");
    const insertPkg = db.prepare(`
      INSERT INTO packages (
        slug, destination_id, title, short_description, full_description,
        duration_days, duration_nights, duration_label, base_currency,
        adult_price_base, child_price_base, single_room_supplement_base,
        hotel_name, hotel_category, hotel_description,
        transport_mode, transport_description,
        inclusions_json, exclusions_json, itinerary_json, available_dates_json, gallery_json,
        max_guests_per_room, category_tags_json, is_featured, is_popular, is_available, seats_available
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of SEED_PACKAGES) {
      const destRow = getDestId.get(p.destination_slug) as { id: number } | undefined;
      if (!destRow) continue;
      insertPkg.run(
        p.slug,
        destRow.id,
        p.title,
        p.short_description,
        p.full_description,
        p.duration_days,
        p.duration_nights,
        `${p.duration_days} Days / ${p.duration_nights} Nights`,
        p.base_currency,
        p.adult_price_base,
        p.child_price_base,
        p.single_room_supplement_base,
        p.hotel_name,
        p.hotel_category,
        p.hotel_description,
        p.transport_mode,
        p.transport_description,
        JSON.stringify(p.inclusions),
        JSON.stringify(p.exclusions),
        JSON.stringify(p.itinerary),
        JSON.stringify(p.available_dates),
        JSON.stringify(p.gallery),
        p.max_guests_per_room,
        JSON.stringify(p.category_tags),
        p.is_featured ? 1 : 0,
        p.is_popular ? 1 : 0,
        p.is_available ? 1 : 0,
        p.seats_available
      );
    }
  }

  // Seed illustrative demo bookings for the Admin Dashboard presentation
  const bookingCount = db.prepare("SELECT COUNT(*) AS count FROM bookings").get() as {
    count: number;
  };
  if (bookingCount.count === 0) {
    const sampleBookings: Array<{
      ref: string;
      slug: string;
      travelDate: string;
      adults: number;
      children: number;
      rooms: number;
      name: string;
      email: string;
      phone: string;
      currency: CurrencyCode;
      bStatus: BookingStatus;
      pStatus: PaymentStatus;
      notes: string;
    }> = [
      {
        ref: "ST-2026-DM01K9",
        slug: "kashmir-lakes-meadows-journey",
        travelDate: "2027-02-08",
        adults: 2,
        children: 0,
        rooms: 1,
        name: "Demo Guest — A. Kapoor",
        email: "demo.guest1@sampletravel.example",
        phone: "+00 000 000 0001",
        currency: "INR",
        bStatus: "CONFIRMED",
        pStatus: "VERIFIED_DEMO",
        notes: "Illustrative confirmed booking (DEMO DATA).",
      },
      {
        ref: "ST-2026-DM02M4",
        slug: "maldives-lagoon-villa-escape",
        travelDate: "2027-02-14",
        adults: 2,
        children: 0,
        rooms: 1,
        name: "Demo Guest — S. Al-Hashimi",
        email: "demo.guest2@sampletravel.example",
        phone: "+00 000 000 0002",
        currency: "AED",
        bStatus: "CONFIRMED",
        pStatus: "VERIFIED_DEMO",
        notes: "Demo honeymoon suite request.",
      },
      {
        ref: "ST-2026-DM03D7",
        slug: "dubai-skyline-desert-horizon",
        travelDate: "2027-01-24",
        adults: 2,
        children: 1,
        rooms: 1,
        name: "Demo Guest — N. Sharma",
        email: "demo.guest3@sampletravel.example",
        phone: "+00 000 000 0003",
        currency: "INR",
        bStatus: "NEW",
        pStatus: "PENDING",
        notes: "Converted AED base price to INR estimate.",
      },
      {
        ref: "ST-2026-DM04B2",
        slug: "bali-ubud-terraces-coast",
        travelDate: "2027-03-08",
        adults: 2,
        children: 0,
        rooms: 1,
        name: "Demo Guest — K. Nair",
        email: "demo.guest4@sampletravel.example",
        phone: "+00 000 000 0004",
        currency: "AED",
        bStatus: "CANCELLED",
        pStatus: "REFUNDED",
        notes: "Sample cancelled booking record for dashboard preview.",
      },
    ];

    const getPkg = db.prepare(
      "SELECT id, base_currency, adult_price_base, child_price_base, single_room_supplement_base FROM packages WHERE slug = ?"
    );
    const insBooking = db.prepare(`
      INSERT INTO bookings (
        booking_ref, package_id, travel_date, adults, children, rooms,
        full_name, email, phone, whatsapp, special_requirements,
        base_currency, base_total_amount, selected_currency, exchange_rate_used,
        display_total_amount, adult_unit_display, child_unit_display, room_supplement_display,
        booking_status, payment_status, payment_mode, admin_notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DEMO_SANDBOX', ?)
    `);
    const insPayment = db.prepare(`
      INSERT INTO payments (
        booking_id, booking_ref, provider, provider_order_id, provider_payment_id,
        currency, amount, status, idempotency_key, raw_meta_json, verified_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const b of sampleBookings) {
      const pkg = getPkg.get(b.slug) as
        | {
            id: number;
            base_currency: CurrencyCode;
            adult_price_base: number;
            child_price_base: number;
            single_room_supplement_base: number;
          }
        | undefined;
      if (!pkg) continue;
      const calc = calculateBookingPrice({
        baseCurrency: pkg.base_currency,
        adultPriceBase: pkg.adult_price_base,
        childPriceBase: pkg.child_price_base,
        singleRoomSupplementBase: pkg.single_room_supplement_base,
        adults: b.adults,
        children: b.children,
        rooms: b.rooms,
        selectedCurrency: b.currency,
      });

      const info = insBooking.run(
        b.ref,
        pkg.id,
        b.travelDate,
        b.adults,
        b.children,
        b.rooms,
        b.name,
        b.email,
        b.phone,
        b.phone,
        "Demo placeholder special request.",
        calc.baseCurrency,
        calc.totalBase,
        calc.selectedCurrency,
        calc.exchangeRateUsed,
        calc.totalDisplay,
        calc.adultUnitDisplay,
        calc.childUnitDisplay,
        calc.roomSupplementDisplay,
        b.bStatus,
        b.pStatus,
        b.notes
      );

      const bookingId = Number(info.lastInsertRowid);
      const payStatus =
        b.pStatus === "VERIFIED_DEMO" || b.pStatus === "REFUNDED"
          ? "VERIFIED_DEMO"
          : b.pStatus === "FAILED"
          ? "FAILED"
          : "INITIATED";

      insPayment.run(
        bookingId,
        b.ref,
        b.currency === "INR" ? "demo_inr_gateway" : "demo_aed_gateway",
        `DEMO_ORD_${b.currency}_${b.ref.slice(-6)}`,
        payStatus === "VERIFIED_DEMO" ? `DEMO_PAY_${b.currency}_${b.ref.slice(-6)}` : null,
        b.currency,
        calc.totalDisplay,
        payStatus,
        `seed-idem-${b.ref}`,
        JSON.stringify({ seed: true, mode: "DEMO_SANDBOX" }),
        payStatus === "VERIFIED_DEMO" ? new Date().toISOString() : null
      );
    }
  }

  // Seed 2 sample enquiries
  const enqCount = db.prepare("SELECT COUNT(*) AS count FROM enquiries").get() as {
    count: number;
  };
  if (enqCount.count === 0) {
    db.prepare(
      "INSERT INTO enquiries (ref_no, full_name, email, phone, destination_interest, message, status) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(
      "ENQ-2026-DM101",
      "Demo Enquirer — V. Rao",
      "demo.enquiry@sampletravel.example",
      "+00 000 000 0010",
      "Kerala",
      "Illustrative enquiry asking for custom family dates in March (DEMO CONTENT).",
      "NEW"
    );
  }
}

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapDestination(row: Record<string, unknown>): Destination {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    country: String(row.country),
    region: row.region as RegionType,
    tagline: String(row.tagline),
    description: String(row.description),
    hero_image: String(row.hero_image),
    best_season: String(row.best_season),
    highlights: safeJsonParse<string[]>(String(row.highlights_json || "[]"), []),
    featured: Boolean(row.featured),
    sort_order: Number(row.sort_order),
    package_count: row.package_count !== undefined ? Number(row.package_count) : undefined,
    starting_price_base:
      row.starting_price_base !== null && row.starting_price_base !== undefined
        ? Number(row.starting_price_base)
        : undefined,
    starting_currency:
      row.starting_currency !== null && row.starting_currency !== undefined
        ? (String(row.starting_currency) as CurrencyCode)
        : undefined,
  };
}

function mapPackage(row: Record<string, unknown>): TravelPackage {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    destination_id: Number(row.destination_id),
    destination_name: String(row.destination_name),
    destination_slug: String(row.destination_slug),
    country: String(row.country),
    region: row.region as RegionType,
    title: String(row.title),
    short_description: String(row.short_description),
    full_description: String(row.full_description),
    duration_days: Number(row.duration_days),
    duration_nights: Number(row.duration_nights),
    duration_label: String(row.duration_label),
    base_currency: row.base_currency as CurrencyCode,
    adult_price_base: Number(row.adult_price_base),
    child_price_base: Number(row.child_price_base),
    single_room_supplement_base: Number(row.single_room_supplement_base || 0),
    hotel_name: String(row.hotel_name),
    hotel_category: String(row.hotel_category),
    hotel_description: String(row.hotel_description || ""),
    transport_mode: String(row.transport_mode),
    transport_description: String(row.transport_description || ""),
    inclusions: safeJsonParse<string[]>(String(row.inclusions_json || "[]"), []),
    exclusions: safeJsonParse<string[]>(String(row.exclusions_json || "[]"), []),
    itinerary: safeJsonParse<ItineraryDay[]>(String(row.itinerary_json || "[]"), []),
    available_dates: safeJsonParse<string[]>(String(row.available_dates_json || "[]"), []),
    gallery: safeJsonParse<string[]>(String(row.gallery_json || "[]"), []),
    max_guests_per_room: Number(row.max_guests_per_room || 3),
    category_tags: safeJsonParse<string[]>(String(row.category_tags_json || "[]"), []),
    is_featured: Boolean(row.is_featured),
    is_popular: Boolean(row.is_popular),
    is_available: Boolean(row.is_available),
    seats_available: Number(row.seats_available ?? 0),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function mapBooking(row: Record<string, unknown>): Booking {
  return {
    id: Number(row.id),
    booking_ref: String(row.booking_ref),
    package_id: Number(row.package_id),
    package_title: String(row.package_title || ""),
    package_slug: String(row.package_slug || ""),
    destination_name: String(row.destination_name || ""),
    travel_date: String(row.travel_date),
    adults: Number(row.adults),
    children: Number(row.children),
    rooms: Number(row.rooms),
    full_name: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone),
    whatsapp: String(row.whatsapp),
    special_requirements: String(row.special_requirements || ""),
    base_currency: row.base_currency as CurrencyCode,
    base_total_amount: Number(row.base_total_amount),
    selected_currency: row.selected_currency as CurrencyCode,
    exchange_rate_used: Number(row.exchange_rate_used),
    display_total_amount: Number(row.display_total_amount),
    adult_unit_display: Number(row.adult_unit_display),
    child_unit_display: Number(row.child_unit_display),
    room_supplement_display: Number(row.room_supplement_display || 0),
    booking_status: row.booking_status as BookingStatus,
    payment_status: row.payment_status as PaymentStatus,
    payment_mode: String(row.payment_mode),
    admin_notes: String(row.admin_notes || ""),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export function listDestinations(filters?: {
  region?: RegionType;
  featured?: boolean;
}): Destination[] {
  const db = getDb();
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (filters?.region) {
    where.push("d.region = ?");
    params.push(filters.region);
  }
  if (filters?.featured) {
    where.push("d.featured = 1");
  }
  const sql = `
    SELECT d.*,
      COUNT(p.id) AS package_count,
      MIN(p.adult_price_base) AS starting_price_base,
      (SELECT p2.base_currency FROM packages p2 WHERE p2.destination_id = d.id ORDER BY p2.adult_price_base ASC LIMIT 1) AS starting_currency
    FROM destinations d
    LEFT JOIN packages p ON p.destination_id = d.id AND p.is_available = 1
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    GROUP BY d.id
    ORDER BY d.sort_order ASC, d.name ASC
  `;
  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  return rows.map(mapDestination);
}

export function listPackages(filters?: {
  region?: string;
  destination?: string;
  search?: string;
  category?: string;
  featured?: boolean;
  popular?: boolean;
  includeUnavailable?: boolean;
}): TravelPackage[] {
  const db = getDb();
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (!filters?.includeUnavailable) {
    where.push("p.is_available = 1");
  }
  if (filters?.region === "INDIA" || filters?.region === "INTERNATIONAL") {
    where.push("d.region = ?");
    params.push(filters.region);
  }
  if (filters?.destination && filters.destination !== "all") {
    where.push("(d.slug = ? OR LOWER(d.name) = LOWER(?))");
    params.push(filters.destination, filters.destination);
  }
  if (filters?.featured) {
    where.push("p.is_featured = 1");
  }
  if (filters?.popular) {
    where.push("p.is_popular = 1");
  }
  if (filters?.search && filters.search.trim()) {
    const q = `%${filters.search.trim().toLowerCase()}%`;
    where.push(
      "(LOWER(p.title) LIKE ? OR LOWER(d.name) LIKE ? OR LOWER(d.country) LIKE ? OR LOWER(p.short_description) LIKE ? OR LOWER(p.category_tags_json) LIKE ?)"
    );
    params.push(q, q, q, q, q);
  }
  if (filters?.category && filters.category !== "all") {
    where.push("LOWER(p.category_tags_json) LIKE ?");
    params.push(`%${filters.category.trim().toLowerCase()}%`);
  }

  const sql = `
    SELECT p.*, d.name AS destination_name, d.slug AS destination_slug, d.country, d.region
    FROM packages p
    JOIN destinations d ON d.id = p.destination_id
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY p.is_featured DESC, p.is_popular DESC, p.id ASC
  `;
  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  return rows.map(mapPackage);
}

export function getPackageBySlug(slug: string, includeUnavailable = false): TravelPackage | null {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT p.*, d.name AS destination_name, d.slug AS destination_slug, d.country, d.region
      FROM packages p
      JOIN destinations d ON d.id = p.destination_id
      WHERE p.slug = ? ${includeUnavailable ? "" : "AND p.is_available = 1"}
      LIMIT 1
    `
    )
    .get(slug) as Record<string, unknown> | undefined;
  return row ? mapPackage(row) : null;
}

export function getPackageById(id: number): TravelPackage | null {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT p.*, d.name AS destination_name, d.slug AS destination_slug, d.country, d.region
      FROM packages p
      JOIN destinations d ON d.id = p.destination_id
      WHERE p.id = ?
      LIMIT 1
    `
    )
    .get(id) as Record<string, unknown> | undefined;
  return row ? mapPackage(row) : null;
}

export function getBookingByRef(bookingRef: string): {
  booking: Booking;
  payments: PaymentRecord[];
} | null {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT b.*, p.title AS package_title, p.slug AS package_slug, d.name AS destination_name
      FROM bookings b
      JOIN packages p ON p.id = b.package_id
      JOIN destinations d ON d.id = p.destination_id
      WHERE UPPER(b.booking_ref) = UPPER(?)
      LIMIT 1
    `
    )
    .get(bookingRef) as Record<string, unknown> | undefined;

  if (!row) return null;
  const booking = mapBooking(row);
  const paymentRows = db
    .prepare("SELECT * FROM payments WHERE booking_id = ? ORDER BY id DESC")
    .all(booking.id) as Array<Record<string, unknown>>;
  const payments: PaymentRecord[] = paymentRows.map((p) => ({
    id: Number(p.id),
    booking_id: Number(p.booking_id),
    booking_ref: String(p.booking_ref),
    provider: String(p.provider),
    provider_order_id: String(p.provider_order_id),
    provider_payment_id: p.provider_payment_id ? String(p.provider_payment_id) : null,
    currency: String(p.currency) as CurrencyCode,
    amount: Number(p.amount),
    status: String(p.status) as PaymentRecord["status"],
    idempotency_key: String(p.idempotency_key),
    raw_meta_json: String(p.raw_meta_json || "{}"),
    verified_at: p.verified_at ? String(p.verified_at) : null,
    created_at: String(p.created_at),
  }));
  return { booking, payments };
}

export function listBookings(filters?: {
  search?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  currency?: string;
}): Booking[] {
  const db = getDb();
  const where: string[] = [];
  const params: string[] = [];
  if (filters?.bookingStatus && filters.bookingStatus !== "ALL") {
    where.push("b.booking_status = ?");
    params.push(filters.bookingStatus);
  }
  if (filters?.paymentStatus && filters.paymentStatus !== "ALL") {
    where.push("b.payment_status = ?");
    params.push(filters.paymentStatus);
  }
  if (filters?.currency && (filters.currency === "INR" || filters.currency === "AED")) {
    where.push("b.selected_currency = ?");
    params.push(filters.currency);
  }
  if (filters?.search && filters.search.trim()) {
    const q = `%${filters.search.trim().toLowerCase()}%`;
    where.push(
      "(LOWER(b.booking_ref) LIKE ? OR LOWER(b.full_name) LIKE ? OR LOWER(b.email) LIKE ? OR LOWER(p.title) LIKE ? OR LOWER(d.name) LIKE ?)"
    );
    params.push(q, q, q, q, q);
  }

  const sql = `
    SELECT b.*, p.title AS package_title, p.slug AS package_slug, d.name AS destination_name
    FROM bookings b
    JOIN packages p ON p.id = b.package_id
    JOIN destinations d ON d.id = p.destination_id
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY b.id DESC
  `;
  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  return rows.map(mapBooking);
}

export function getDashboardStats(): DashboardStats {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT
        COUNT(*) AS total_bookings,
        SUM(CASE WHEN booking_status = 'NEW' THEN 1 ELSE 0 END) AS new_bookings,
        SUM(CASE WHEN booking_status = 'CONFIRMED' THEN 1 ELSE 0 END) AS confirmed_bookings,
        SUM(CASE WHEN payment_status = 'PENDING' THEN 1 ELSE 0 END) AS pending_payments,
        SUM(CASE WHEN booking_status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled_bookings,
        SUM(CASE WHEN payment_status = 'FAILED' THEN 1 ELSE 0 END) AS failed_payments,
        COALESCE(SUM(CASE WHEN payment_status = 'VERIFIED_DEMO' AND selected_currency = 'INR' THEN display_total_amount ELSE 0 END), 0) AS demo_revenue_inr,
        COALESCE(SUM(CASE WHEN payment_status = 'VERIFIED_DEMO' AND selected_currency = 'AED' THEN display_total_amount ELSE 0 END), 0) AS demo_revenue_aed
      FROM bookings
    `
    )
    .get() as Record<string, number | null>;

  const pkgRow = db
    .prepare(
      "SELECT COUNT(*) AS total_packages, SUM(CASE WHEN is_available = 1 THEN 1 ELSE 0 END) AS available_packages FROM packages"
    )
    .get() as Record<string, number | null>;

  const enqRow = db.prepare("SELECT COUNT(*) AS total_enquiries FROM enquiries").get() as {
    total_enquiries: number;
  };

  return {
    total_bookings: Number(row.total_bookings || 0),
    new_bookings: Number(row.new_bookings || 0),
    confirmed_bookings: Number(row.confirmed_bookings || 0),
    pending_payments: Number(row.pending_payments || 0),
    cancelled_bookings: Number(row.cancelled_bookings || 0),
    failed_payments: Number(row.failed_payments || 0),
    total_packages: Number(pkgRow.total_packages || 0),
    available_packages: Number(pkgRow.available_packages || 0),
    total_enquiries: Number(enqRow.total_enquiries || 0),
    demo_revenue_inr: Number(row.demo_revenue_inr || 0),
    demo_revenue_aed: Number(row.demo_revenue_aed || 0),
  };
}

export function listEnquiries(): Enquiry[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM enquiries ORDER BY id DESC")
    .all() as Array<Record<string, unknown>>;
  return rows.map((e) => ({
    id: Number(e.id),
    ref_no: String(e.ref_no),
    full_name: String(e.full_name),
    email: String(e.email),
    phone: String(e.phone || ""),
    destination_interest: String(e.destination_interest || "General Enquiry"),
    message: String(e.message),
    status: String(e.status) as EnquiryStatus,
    created_at: String(e.created_at),
  }));
}

export function updateEnquiryStatus(id: number, status: EnquiryStatus): boolean {
  const db = getDb();
  const res = db.prepare("UPDATE enquiries SET status = ? WHERE id = ?").run(status, id);
  return res.changes > 0;
}
