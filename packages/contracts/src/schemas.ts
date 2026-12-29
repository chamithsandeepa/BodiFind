import { z } from 'zod';
import {
  AvailabilityStatus,
  BathroomType,
  ContactChannel,
  FurnishingStatus,
  GenderSuitability,
  MealOption,
  ParkingOption,
  PropertyType,
  ReportReason,
  ReportStatus,
  RoomType,
  UserRole,
} from './enums';

const sriLankanPhoneRegex = /^(?:\+94|94|0)?7[0-9]{8}$|^(?:\+94|94|0)?[1-9][0-9]{8}$/;

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(100),
  email: z.string().trim().email('Enter a valid email address').max(160).toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must include a letter')
    .regex(/[0-9]/, 'Password must include a number'),
  phone: z
    .string()
    .trim()
    .regex(sriLankanPhoneRegex, 'Enter a valid Sri Lankan phone number')
    .optional()
    .or(z.literal('')),
  role: z.enum([UserRole.SEEKER, UserRole.OWNER]).default(UserRole.SEEKER),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Enter your password').max(128),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16, 'Invalid reset token'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must include a letter')
    .regex(/[0-9]/, 'Password must include a number'),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(16, 'Invalid verification token'),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(sriLankanPhoneRegex, 'Enter a valid Sri Lankan phone number')
    .optional()
    .or(z.literal('')),
  whatsappNumber: z
    .string()
    .trim()
    .regex(sriLankanPhoneRegex, 'Enter a valid WhatsApp number')
    .optional()
    .or(z.literal('')),
  businessName: z.string().trim().max(120).optional().or(z.literal('')),
  bio: z.string().trim().max(500).optional().or(z.literal('')),
});
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const propertyInputSchema = z.object({
  title: z.string().trim().min(8, 'Title must be at least 8 characters').max(120),
  description: z.string().trim().min(30, 'Describe the accommodation in at least 30 characters').max(3000),
  propertyType: z.nativeEnum(PropertyType),
  roomType: z.nativeEnum(RoomType),
  monthlyRentLkr: z.coerce
    .number()
    .int('Monthly rent must be a whole LKR amount')
    .positive('Monthly rent must be greater than zero')
    .max(10000000, 'Enter a realistic monthly rent in LKR'),
  depositLkr: z.coerce
    .number()
    .int('Deposit must be a whole LKR amount')
    .min(0, 'Deposit cannot be negative')
    .max(50000000)
    .nullable()
    .optional(),
  additionalCharges: z.string().trim().max(400).optional().or(z.literal('')),
  locationId: z.string().uuid('Select a valid city or town'),
  publicAddressNote: z
    .string()
    .trim()
    .min(4, 'Add a general area or nearby landmark (avoid exact house number)')
    .max(200),
  latitude: z.coerce.number().min(5.8).max(9.9).nullable().optional(),
  longitude: z.coerce.number().min(79.4).max(82.0).nullable().optional(),
  genderSuitability: z.nativeEnum(GenderSuitability),
  availableRooms: z.coerce.number().int().min(0, 'Available rooms cannot be negative').max(200),
  bathroomType: z.nativeEnum(BathroomType),
  furnishing: z.nativeEnum(FurnishingStatus),
  meals: z.nativeEnum(MealOption),
  parking: z.nativeEnum(ParkingOption),
  minimumStayMonths: z.coerce.number().int().min(1).max(36).nullable().optional(),
  houseRules: z.string().trim().max(1500).optional().or(z.literal('')),
  facilityIds: z.array(z.string().uuid()).max(30).default([]),
  contactPhone: z
    .string()
    .trim()
    .regex(sriLankanPhoneRegex, 'Enter a valid contact phone number')
    .optional()
    .or(z.literal('')),
  whatsappNumber: z
    .string()
    .trim()
    .regex(sriLankanPhoneRegex, 'Enter a valid WhatsApp number')
    .optional()
    .or(z.literal('')),
});
export type PropertyInput = z.infer<typeof propertyInputSchema>;

export const availabilityUpdateSchema = z.object({
  availabilityStatus: z.nativeEnum(AvailabilityStatus),
  availableRooms: z.coerce.number().int().min(0).max(200),
});

export const searchPropertiesQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  location: z.string().trim().max(120).optional(),
  locationId: z.string().uuid().optional(),
  propertyType: z.nativeEnum(PropertyType).optional(),
  roomType: z.nativeEnum(RoomType).optional(),
  genderSuitability: z.nativeEnum(GenderSuitability).optional(),
  availabilityStatus: z.nativeEnum(AvailabilityStatus).optional(),
  minRent: z.coerce.number().int().min(0).optional(),
  maxRent: z.coerce.number().int().positive().optional(),
  facilities: z.string().optional(),
  lat: z.coerce.number().min(5.8).max(9.9).optional(),
  lng: z.coerce.number().min(79.4).max(82.0).optional(),
  radiusKm: z.coerce.number().min(1).max(50).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'distance']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});
export type SearchPropertiesQuery = z.infer<typeof searchPropertiesQuerySchema>;

export const createReportSchema = z.object({
  reason: z.nativeEnum(ReportReason),
  description: z
    .string()
    .trim()
    .min(10, 'Please explain the issue in at least 10 characters')
    .max(1000),
});

export const moderationReasonSchema = z.object({
  reason: z.string().trim().min(10, 'Provide a clear reason (at least 10 characters)').max(1000),
});

export const updateReportAdminSchema = z.object({
  status: z.nativeEnum(ReportStatus),
  adminNotes: z.string().trim().max(1500).optional(),
});

export const confirmImageUploadSchema = z.object({
  publicId: z.string().trim().min(1).max(255),
  secureUrl: z.string().url().max(500),
  width: z.coerce.number().int().positive().max(10000),
  height: z.coerce.number().int().positive().max(10000),
  bytes: z.coerce.number().int().positive().max(8 * 1024 * 1024),
  format: z.enum(['jpg', 'jpeg', 'png', 'webp']),
  isCover: z.boolean().optional(),
  altText: z.string().trim().max(200).optional(),
});

export const reorderImagesSchema = z.object({
  orderedImageIds: z.array(z.string().uuid()).min(1).max(12),
  coverImageId: z.string().uuid().optional(),
});

export const contactEventSchema = z.object({
  channel: z.nativeEnum(ContactChannel),
});
