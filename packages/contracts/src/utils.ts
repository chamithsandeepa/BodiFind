/**
 * Format an integer amount as Sri Lankan Rupees (e.g. 25000 -> "Rs. 25,000").
 */
export function formatLkr(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Not specified';
  }
  return `Rs. ${new Intl.NumberFormat('en-LK', {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

/**
 * Normalize a Sri Lankan phone number to E.164 format (+94XXXXXXXXX).
 */
export function normalizeSriLankanPhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/[^\d+]/g, '');
  if (!digits) return null;

  if (digits.startsWith('+94') && digits.length === 12) {
    return digits;
  }
  if (digits.startsWith('94') && digits.length === 11) {
    return `+${digits}`;
  }
  if (digits.startsWith('0') && digits.length === 10) {
    return `+94${digits.slice(1)}`;
  }
  if (/^[1-9]\d{8}$/.test(digits)) {
    return `+94${digits}`;
  }
  return null;
}

/**
 * Build a safe tel: URL from a Sri Lankan phone number.
 */
export function buildTelUrl(phone: string | null | undefined): string | null {
  const normalized = normalizeSriLankanPhone(phone);
  if (!normalized) return null;
  return `tel:${normalized}`;
}

/**
 * Build a safe WhatsApp wa.me URL with encoded prefilled message.
 */
export function buildWhatsAppUrl(
  phone: string | null | undefined,
  propertyTitle: string,
  propertyUrl?: string,
): string | null {
  const normalized = normalizeSriLankanPhone(phone);
  if (!normalized) return null;
  const waNumber = normalized.replace('+', '');
  const messageLines = [
    `Hello, I found your listing "${propertyTitle}" on BodiFind and would like to know if it is still available.`,
  ];
  if (propertyUrl) {
    messageLines.push(propertyUrl);
  }
  const encoded = encodeURIComponent(messageLines.join('\n'));
  return `https://wa.me/${waNumber}?text=${encoded}`;
}

/**
 * Convert arbitrary text into a clean URL-safe slug.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Format a relative date string (e.g. "Confirmed 2 days ago").
 */
export function formatRelativeDate(isoDate: string | Date): string {
  const date = typeof isoDate === 'string' ? new Date(isoDate) : isoDate;
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
  return date.toLocaleDateString('en-LK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Build a Cloudinary responsive transformation URL safely.
 */
export function optimizeCloudinaryUrl(url: string, width = 800, height?: number): string {
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }
  const transforms = [`f_auto`, `q_auto`, `w_${width}`, height ? `h_${height},c_fill` : 'c_limit'];
  return url.replace('/upload/', `/upload/${transforms.join(',')}/`);
}
