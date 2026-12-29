'use client';

import { MessageCircle, Phone } from 'lucide-react';
import { buildTelUrl, buildWhatsAppUrl } from '@bodifind/contracts';
import { apiFetch, APP_URL } from '@/lib/api';

export function ContactActions({
  propertyId,
  propertySlug,
  propertyTitle,
  phone,
  whatsappNumber,
}: {
  propertyId: string;
  propertySlug: string;
  propertyTitle: string;
  phone?: string | null;
  whatsappNumber?: string | null;
}) {
  const telUrl = buildTelUrl(phone);
  const waUrl = buildWhatsAppUrl(
    whatsappNumber || phone,
    propertyTitle,
    `${APP_URL}/property/${propertySlug}`,
  );

  const trackClick = (channel: 'PHONE' | 'WHATSAPP') => {
    apiFetch(`/properties/${propertyId}/contact-event`, {
      method: 'POST',
      body: JSON.stringify({ channel }),
      skipRefresh: true,
    }).catch(() => undefined);
  };

  if (!telUrl && !waUrl) {
    return (
      <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
        Owner has not provided direct contact details on this listing.
      </p>
    );
  }

  return (
    <div className="space-y-2.5">
      {telUrl ? (
        <a
          href={telUrl}
          onClick={() => trackClick('PHONE')}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call Owner ({phone})
        </a>
      ) : null}

      {waUrl ? (
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackClick('WHATSAPP')}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-emerald-600 bg-emerald-50 px-4 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp Owner
        </a>
      ) : null}
    </div>
  );
}
