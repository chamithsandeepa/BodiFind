import { PropertyStatus, ReportStatus } from './enums';

export const IMAGE_CONSTRAINTS = {
  MAX_IMAGES_PER_PROPERTY: 12,
  MAX_FILE_SIZE_BYTES: 8 * 1024 * 1024, // 8 MB
  ALLOWED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/webp'] as const,
  ALLOWED_FORMATS: ['jpg', 'jpeg', 'png', 'webp'] as const,
} as const;

export const LISTING_DEFAULTS = {
  LISTING_EXPIRY_DAYS: 60,
  SEARCH_DEFAULT_LIMIT: 12,
  SEARCH_MAX_LIMIT: 48,
  MAX_RADIUS_KM: 50,
} as const;

/**
 * Allowed owner-initiated transitions for property moderation lifecycle.
 */
export const OWNER_PROPERTY_TRANSITIONS: Record<string, PropertyStatus[]> = {
  submit: [PropertyStatus.DRAFT, PropertyStatus.CHANGES_REQUESTED, PropertyStatus.REJECTED],
  pause: [PropertyStatus.APPROVED],
  renew: [PropertyStatus.EXPIRED, PropertyStatus.PAUSED, PropertyStatus.RENTED],
  edit: [
    PropertyStatus.DRAFT,
    PropertyStatus.CHANGES_REQUESTED,
    PropertyStatus.REJECTED,
    PropertyStatus.PAUSED,
    PropertyStatus.APPROVED,
    PropertyStatus.EXPIRED,
  ],
  delete: [
    PropertyStatus.DRAFT,
    PropertyStatus.CHANGES_REQUESTED,
    PropertyStatus.REJECTED,
    PropertyStatus.PAUSED,
    PropertyStatus.EXPIRED,
    PropertyStatus.RENTED,
  ],
};

/**
 * Allowed admin-initiated status transitions.
 */
export const ADMIN_STATUS_TRANSITIONS: Record<PropertyStatus, PropertyStatus[]> = {
  DRAFT: [PropertyStatus.SUSPENDED, PropertyStatus.DELETED],
  PENDING_REVIEW: [
    PropertyStatus.APPROVED,
    PropertyStatus.REJECTED,
    PropertyStatus.CHANGES_REQUESTED,
    PropertyStatus.SUSPENDED,
  ],
  CHANGES_REQUESTED: [
    PropertyStatus.APPROVED,
    PropertyStatus.REJECTED,
    PropertyStatus.SUSPENDED,
    PropertyStatus.DELETED,
  ],
  APPROVED: [PropertyStatus.SUSPENDED, PropertyStatus.DELETED, PropertyStatus.PAUSED],
  REJECTED: [PropertyStatus.APPROVED, PropertyStatus.SUSPENDED, PropertyStatus.DELETED],
  PAUSED: [PropertyStatus.APPROVED, PropertyStatus.SUSPENDED, PropertyStatus.DELETED],
  EXPIRED: [PropertyStatus.APPROVED, PropertyStatus.SUSPENDED, PropertyStatus.DELETED],
  RENTED: [PropertyStatus.SUSPENDED, PropertyStatus.DELETED],
  SUSPENDED: [PropertyStatus.APPROVED, PropertyStatus.DELETED],
  DELETED: [],
};

export const REPORT_STATUS_TRANSITIONS: Record<ReportStatus, ReportStatus[]> = {
  OPEN: [ReportStatus.UNDER_REVIEW, ReportStatus.RESOLVED, ReportStatus.DISMISSED],
  UNDER_REVIEW: [ReportStatus.RESOLVED, ReportStatus.DISMISSED],
  RESOLVED: [],
  DISMISSED: [],
};

export function canTransitionReportStatus(from: ReportStatus, to: ReportStatus): boolean {
  return REPORT_STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}

export function canOwnerTransition(
  action: keyof typeof OWNER_PROPERTY_TRANSITIONS,
  currentStatus: PropertyStatus,
): boolean {
  return OWNER_PROPERTY_TRANSITIONS[action].includes(currentStatus);
}

export function canAdminTransition(from: PropertyStatus, to: PropertyStatus): boolean {
  return ADMIN_STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}
