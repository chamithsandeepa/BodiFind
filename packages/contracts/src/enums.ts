export const UserRole = {
  SEEKER: 'SEEKER',
  OWNER: 'OWNER',
  ADMIN: 'ADMIN',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const AccountStatus = {
  ACTIVE: 'ACTIVE',
  PENDING_VERIFICATION: 'PENDING_VERIFICATION',
  SUSPENDED: 'SUSPENDED',
  DELETED: 'DELETED',
} as const;
export type AccountStatus = (typeof AccountStatus)[keyof typeof AccountStatus];

export const PropertyType = {
  BOARDING_ROOM: 'BOARDING_ROOM',
  STUDENT_HOSTEL: 'STUDENT_HOSTEL',
  WORKING_HOSTEL: 'WORKING_HOSTEL',
  ANNEX: 'ANNEX',
  RENTAL_ROOM: 'RENTAL_ROOM',
  GUEST_HOUSE: 'GUEST_HOUSE',
  OTHER: 'OTHER',
} as const;
export type PropertyType = (typeof PropertyType)[keyof typeof PropertyType];

export const RoomType = {
  SINGLE: 'SINGLE',
  DOUBLE: 'DOUBLE',
  SHARED: 'SHARED',
  STUDIO: 'STUDIO',
  WHOLE_UNIT: 'WHOLE_UNIT',
  OTHER: 'OTHER',
} as const;
export type RoomType = (typeof RoomType)[keyof typeof RoomType];

export const GenderSuitability = {
  ANY: 'ANY',
  MALE_ONLY: 'MALE_ONLY',
  FEMALE_ONLY: 'FEMALE_ONLY',
  FAMILY: 'FAMILY',
  STUDENTS_ONLY: 'STUDENTS_ONLY',
  WORKING_PROFESSIONALS: 'WORKING_PROFESSIONALS',
} as const;
export type GenderSuitability = (typeof GenderSuitability)[keyof typeof GenderSuitability];

export const AvailabilityStatus = {
  AVAILABLE: 'AVAILABLE',
  LIMITED: 'LIMITED',
  UNAVAILABLE: 'UNAVAILABLE',
  RENTED: 'RENTED',
} as const;
export type AvailabilityStatus = (typeof AvailabilityStatus)[keyof typeof AvailabilityStatus];

export const PropertyStatus = {
  DRAFT: 'DRAFT',
  PENDING_REVIEW: 'PENDING_REVIEW',
  CHANGES_REQUESTED: 'CHANGES_REQUESTED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  PAUSED: 'PAUSED',
  EXPIRED: 'EXPIRED',
  RENTED: 'RENTED',
  SUSPENDED: 'SUSPENDED',
  DELETED: 'DELETED',
} as const;
export type PropertyStatus = (typeof PropertyStatus)[keyof typeof PropertyStatus];

export const ReportStatus = {
  OPEN: 'OPEN',
  UNDER_REVIEW: 'UNDER_REVIEW',
  RESOLVED: 'RESOLVED',
  DISMISSED: 'DISMISSED',
} as const;
export type ReportStatus = (typeof ReportStatus)[keyof typeof ReportStatus];

export const ReportReason = {
  FAKE_LISTING: 'FAKE_LISTING',
  WRONG_PRICE: 'WRONG_PRICE',
  UNAVAILABLE: 'UNAVAILABLE',
  SCAM_OR_FRAUD: 'SCAM_OR_FRAUD',
  INAPPROPRIATE_CONTENT: 'INAPPROPRIATE_CONTENT',
  DUPLICATE_LISTING: 'DUPLICATE_LISTING',
  WRONG_LOCATION: 'WRONG_LOCATION',
  OTHER: 'OTHER',
} as const;
export type ReportReason = (typeof ReportReason)[keyof typeof ReportReason];

export const ImageStatus = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  REMOVED: 'REMOVED',
  FAILED: 'FAILED',
} as const;
export type ImageStatus = (typeof ImageStatus)[keyof typeof ImageStatus];

export const BathroomType = {
  ATTACHED: 'ATTACHED',
  SHARED: 'SHARED',
  BOTH: 'BOTH',
} as const;
export type BathroomType = (typeof BathroomType)[keyof typeof BathroomType];

export const FurnishingStatus = {
  UNFURNISHED: 'UNFURNISHED',
  SEMI_FURNISHED: 'SEMI_FURNISHED',
  FURNISHED: 'FURNISHED',
} as const;
export type FurnishingStatus = (typeof FurnishingStatus)[keyof typeof FurnishingStatus];

export const MealOption = {
  NOT_PROVIDED: 'NOT_PROVIDED',
  OPTIONAL: 'OPTIONAL',
  INCLUDED: 'INCLUDED',
} as const;
export type MealOption = (typeof MealOption)[keyof typeof MealOption];

export const ParkingOption = {
  NONE: 'NONE',
  BIKE: 'BIKE',
  CAR: 'CAR',
  BOTH: 'BOTH',
} as const;
export type ParkingOption = (typeof ParkingOption)[keyof typeof ParkingOption];

export const LocationType = {
  PROVINCE: 'PROVINCE',
  DISTRICT: 'DISTRICT',
  CITY: 'CITY',
} as const;
export type LocationType = (typeof LocationType)[keyof typeof LocationType];

export const ContactChannel = {
  PHONE: 'PHONE',
  WHATSAPP: 'WHATSAPP',
} as const;
export type ContactChannel = (typeof ContactChannel)[keyof typeof ContactChannel];

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  BOARDING_ROOM: 'Boarding Room',
  STUDENT_HOSTEL: 'Student Hostel',
  WORKING_HOSTEL: 'Working-Person Hostel',
  ANNEX: 'Annex',
  RENTAL_ROOM: 'Rental Room',
  GUEST_HOUSE: 'Guest House',
  OTHER: 'Other Accommodation',
};

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  SINGLE: 'Single Room',
  DOUBLE: 'Double Room',
  SHARED: 'Shared Room',
  STUDIO: 'Studio',
  WHOLE_UNIT: 'Whole Unit',
  OTHER: 'Other',
};

export const GENDER_LABELS: Record<GenderSuitability, string> = {
  ANY: 'Anyone Welcome',
  MALE_ONLY: 'Males Only',
  FEMALE_ONLY: 'Females Only',
  FAMILY: 'Families',
  STUDENTS_ONLY: 'Students Only',
  WORKING_PROFESSIONALS: 'Working Professionals',
};

export const AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  AVAILABLE: 'Available',
  LIMITED: 'Limited Rooms',
  UNAVAILABLE: 'Unavailable',
  RENTED: 'Rented Out',
};

export const PROPERTY_STATUS_LABELS: Record<PropertyStatus, string> = {
  DRAFT: 'Draft',
  PENDING_REVIEW: 'Pending Review',
  CHANGES_REQUESTED: 'Changes Requested',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  PAUSED: 'Paused',
  EXPIRED: 'Expired',
  RENTED: 'Rented',
  SUSPENDED: 'Suspended',
  DELETED: 'Deleted',
};

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  FAKE_LISTING: 'Fake or misleading listing',
  WRONG_PRICE: 'Incorrect rent or charges',
  UNAVAILABLE: 'Already rented / unavailable',
  SCAM_OR_FRAUD: 'Suspected scam or fraud',
  INAPPROPRIATE_CONTENT: 'Inappropriate photos or text',
  DUPLICATE_LISTING: 'Duplicate listing',
  WRONG_LOCATION: 'Incorrect location',
  OTHER: 'Other concern',
};

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  OPEN: 'Open',
  UNDER_REVIEW: 'Under Review',
  RESOLVED: 'Resolved',
  DISMISSED: 'Dismissed',
};

export const BATHROOM_LABELS: Record<BathroomType, string> = {
  ATTACHED: 'Attached Bathroom',
  SHARED: 'Shared Bathroom',
  BOTH: 'Attached & Shared Options',
};

export const FURNISHING_LABELS: Record<FurnishingStatus, string> = {
  UNFURNISHED: 'Unfurnished',
  SEMI_FURNISHED: 'Semi-Furnished',
  FURNISHED: 'Fully Furnished',
};

export const MEAL_LABELS: Record<MealOption, string> = {
  NOT_PROVIDED: 'No Meals Provided',
  OPTIONAL: 'Meals Optional (Extra)',
  INCLUDED: 'Meals Included',
};

export const PARKING_LABELS: Record<ParkingOption, string> = {
  NONE: 'No Parking',
  BIKE: 'Motorbike / Scooter',
  CAR: 'Car Parking',
  BOTH: 'Car & Bike Parking',
};
