export type CurrencyCode = "INR" | "AED";

export type RegionType = "INDIA" | "INTERNATIONAL";

export type BookingStatus = "NEW" | "CONFIRMED" | "CANCELLED" | "COMPLETED";

export type PaymentStatus = "PENDING" | "VERIFIED_DEMO" | "FAILED" | "REFUNDED";

export type EnquiryStatus = "NEW" | "REPLIED" | "CLOSED";

export interface Destination {
  id: number;
  slug: string;
  name: string;
  country: string;
  region: RegionType;
  tagline: string;
  description: string;
  hero_image: string;
  best_season: string;
  highlights: string[];
  featured: boolean;
  sort_order: number;
  package_count?: number;
  starting_price_base?: number;
  starting_currency?: CurrencyCode;
}

export interface ItineraryDay {
  day: number;
  title: string;
  summary: string;
}

export interface TravelPackage {
  id: number;
  slug: string;
  destination_id: number;
  destination_name: string;
  destination_slug: string;
  country: string;
  region: RegionType;
  title: string;
  short_description: string;
  full_description: string;
  duration_days: number;
  duration_nights: number;
  duration_label: string;
  base_currency: CurrencyCode;
  adult_price_base: number;
  child_price_base: number;
  single_room_supplement_base: number;
  hotel_name: string;
  hotel_category: string;
  hotel_description: string;
  transport_mode: string;
  transport_description: string;
  inclusions: string[];
  exclusions: string[];
  itinerary: ItineraryDay[];
  available_dates: string[];
  gallery: string[];
  max_guests_per_room: number;
  category_tags: string[];
  is_featured: boolean;
  is_popular: boolean;
  is_available: boolean;
  seats_available: number;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: number;
  booking_ref: string;
  package_id: number;
  package_title: string;
  package_slug: string;
  destination_name: string;
  travel_date: string;
  adults: number;
  children: number;
  rooms: number;
  full_name: string;
  email: string;
  phone: string;
  whatsapp: string;
  special_requirements: string;
  base_currency: CurrencyCode;
  base_total_amount: number;
  selected_currency: CurrencyCode;
  exchange_rate_used: number;
  display_total_amount: number;
  adult_unit_display: number;
  child_unit_display: number;
  room_supplement_display: number;
  booking_status: BookingStatus;
  payment_status: PaymentStatus;
  payment_mode: string;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface PaymentRecord {
  id: number;
  booking_id: number;
  booking_ref: string;
  provider: string;
  provider_order_id: string;
  provider_payment_id: string | null;
  currency: CurrencyCode;
  amount: number;
  status: "INITIATED" | "VERIFIED_DEMO" | "FAILED" | "CANCELLED";
  idempotency_key: string;
  raw_meta_json: string;
  verified_at: string | null;
  created_at: string;
}

export interface Enquiry {
  id: number;
  ref_no: string;
  full_name: string;
  email: string;
  phone: string;
  destination_interest: string;
  message: string;
  status: EnquiryStatus;
  created_at: string;
}

export interface AdminUser {
  id: number;
  email: string;
  full_name: string;
  role: "admin" | "customer";
}

export interface DashboardStats {
  total_bookings: number;
  new_bookings: number;
  confirmed_bookings: number;
  pending_payments: number;
  cancelled_bookings: number;
  failed_payments: number;
  total_packages: number;
  available_packages: number;
  total_enquiries: number;
  demo_revenue_inr: number;
  demo_revenue_aed: number;
}
