import { z } from "zod";

export const currencySchema = z.enum(["INR", "AED"]);

export const createBookingSchema = z.object({
  packageId: z.coerce.number().int().positive(),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid travel date."),
  adults: z.coerce.number().int().min(1, "At least 1 adult is required.").max(20, "Maximum 20 adults per online booking."),
  children: z.coerce.number().int().min(0).max(15, "Maximum 15 children per online booking."),
  rooms: z.coerce.number().int().min(1, "At least 1 room is required.").max(10, "Maximum 10 rooms per online booking."),
  fullName: z.string().trim().min(2, "Full name is required.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(150),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(24)
    .regex(/^[+\d\s\-()]+$/, "Phone number contains invalid characters."),
  whatsapp: z
    .string()
    .trim()
    .min(7, "Please enter a valid WhatsApp number.")
    .max(24)
    .regex(/^[+\d\s\-()]+$/, "WhatsApp number contains invalid characters."),
  specialRequirements: z.string().trim().max(1000).optional().default(""),
  selectedCurrency: currencySchema,
});

export const verifyPaymentSchema = z.object({
  bookingRef: z.string().trim().min(5).max(40),
  orderId: z.string().trim().min(5).max(80),
  demoOutcome: z.enum(["SUCCESS", "FAILED", "CANCELLED"]).optional(),
  providerPaymentId: z.string().trim().max(100).optional(),
  providerSignature: z.string().trim().max(256).optional(),
});

export const contactEnquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(150),
  phone: z.string().trim().max(24).optional().default(""),
  destinationInterest: z.string().trim().max(100).optional().default("General Enquiry"),
  message: z.string().trim().min(10, "Please share a few details (at least 10 characters).").max(2000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(150),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const updateBookingSchema = z.object({
  bookingStatus: z.enum(["NEW", "CONFIRMED", "CANCELLED", "COMPLETED"]).optional(),
  paymentStatus: z.enum(["PENDING", "VERIFIED_DEMO", "FAILED", "REFUNDED"]).optional(),
  adminNotes: z.string().trim().max(1500).optional(),
});

export const packageInputSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z.string().trim().min(3).max(100).optional(),
  destinationId: z.coerce.number().int().positive(),
  shortDescription: z.string().trim().min(10).max(320),
  fullDescription: z.string().trim().min(20).max(3000),
  durationDays: z.coerce.number().int().min(1).max(30),
  durationNights: z.coerce.number().int().min(0).max(29),
  baseCurrency: currencySchema,
  adultPriceBase: z.coerce.number().int().min(500).max(5000000),
  childPriceBase: z.coerce.number().int().min(0).max(5000000),
  singleRoomSupplementBase: z.coerce.number().int().min(0).max(2000000).default(0),
  hotelName: z.string().trim().min(2).max(160),
  hotelCategory: z.string().trim().min(2).max(80),
  hotelDescription: z.string().trim().max(1000).optional().default(""),
  transportMode: z.string().trim().min(2).max(120),
  transportDescription: z.string().trim().max(1000).optional().default(""),
  inclusions: z.array(z.string().trim().min(1).max(200)).min(1).max(25),
  exclusions: z.array(z.string().trim().min(1).max(200)).min(1).max(25),
  availableDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).min(1).max(24),
  gallery: z.array(z.string().trim().min(1).max(500)).min(1).max(10),
  maxGuestsPerRoom: z.coerce.number().int().min(1).max(6).default(3),
  categoryTags: z.array(z.string().trim().min(1).max(40)).max(8).default([]),
  isFeatured: z.boolean().default(false),
  isPopular: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  seatsAvailable: z.coerce.number().int().min(0).max(200).default(20),
});
