import {
  AccountStatus,
  AvailabilityStatus,
  BathroomType,
  FurnishingStatus,
  GenderSuitability,
  ImageStatus,
  LocationType,
  MealOption,
  ParkingOption,
  PropertyStatus,
  PropertyType,
  ReportReason,
  ReportStatus,
  RoomType,
  UserRole,
} from './enums';

export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: ApiMeta;
  requestId?: string;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  errors?: string[];
  code?: string;
  requestId?: string;
  timestamp: string;
}

export interface LocationDto {
  id: string;
  name: string;
  slug: string;
  type: LocationType;
  parentId: string | null;
  provinceName?: string;
  districtName?: string;
  latitude?: number | null;
  longitude?: number | null;
  isPopular?: boolean;
  propertyCount?: number;
}

export interface FacilityDto {
  id: string;
  name: string;
  slug: string;
  icon: string;
  category: string;
}

export interface PropertyImageDto {
  id: string;
  secureUrl: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  isCover: boolean;
  sortOrder: number;
  status: ImageStatus;
  altText?: string | null;
}

export interface PublicOwnerDto {
  id: string;
  displayName: string;
  businessName?: string | null;
  phone?: string | null;
  whatsappNumber?: string | null;
  memberSince: string;
}

export interface PropertySummaryDto {
  id: string;
  slug: string;
  title: string;
  propertyType: PropertyType;
  roomType: RoomType;
  monthlyRentLkr: number;
  depositLkr: number | null;
  genderSuitability: GenderSuitability;
  availabilityStatus: AvailabilityStatus;
  availableRooms: number;
  lastConfirmedAt: string;
  status: PropertyStatus;
  publicAddressNote: string;
  location: {
    id: string;
    name: string;
    slug: string;
    districtName?: string;
    provinceName?: string;
  };
  coverImage: {
    secureUrl: string;
    altText?: string | null;
  } | null;
  imageCount: number;
  facilities: Array<{ id: string; name: string; slug: string; icon: string }>;
  distanceKm?: number | null;
  createdAt: string;
  publishedAt?: string | null;
}

export interface PropertyDetailDto extends PropertySummaryDto {
  description: string;
  additionalCharges: string | null;
  bathroomType: BathroomType;
  furnishing: FurnishingStatus;
  meals: MealOption;
  parking: ParkingOption;
  minimumStayMonths: number | null;
  houseRules: string | null;
  latitude: number | null;
  longitude: number | null;
  images: PropertyImageDto[];
  owner: PublicOwnerDto;
  expiresAt: string | null;
  moderationNote?: string | null;
  contactClickCount?: number;
  viewCount?: number;
  isFavourited?: boolean;
}

export interface AuthUserDto {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  status: AccountStatus;
  emailVerifiedAt: string | null;
  ownerProfile?: {
    businessName: string | null;
    whatsappNumber: string | null;
    bio: string | null;
  } | null;
  createdAt: string;
}

export interface OwnerDashboardSummaryDto {
  totalListings: number;
  approvedListings: number;
  pendingListings: number;
  changesRequestedListings: number;
  rejectedListings: number;
  pausedListings: number;
  rentedListings: number;
  draftListings: number;
  expiredListings: number;
  totalContactClicks: number;
}

export interface AdminOverviewDto {
  totalUsers: number;
  totalOwners: number;
  totalListings: number;
  approvedListings: number;
  pendingReviews: number;
  rejectedListings: number;
  openReports: number;
}

export interface PropertyReportDto {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertySlug: string;
  reason: ReportReason;
  description: string;
  status: ReportStatus;
  adminNotes: string | null;
  createdAt: string;
  reviewedAt: string | null;
  reporter?: {
    id: string;
    fullName: string;
    email: string;
  } | null;
}

export interface StatusHistoryDto {
  id: string;
  fromStatus: PropertyStatus | null;
  toStatus: PropertyStatus;
  reason: string | null;
  actorName: string;
  actorRole: UserRole;
  createdAt: string;
}

export interface AuditLogDto {
  id: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  reason: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface UploadSignatureDto {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string;
  maxFileSize: number;
}
