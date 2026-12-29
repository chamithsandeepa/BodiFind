'use client';

import * as React from 'react';
import { Building2, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { optimizeCloudinaryUrl, type PropertyImageDto } from '@bodifind/contracts';

export function PropertyGallery({
  images,
  title,
}: {
  images: PropertyImageDto[];
  title: string;
}) {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);

  if (!images || images.length === 0) {
    return (
      <div className="flex aspect-[16/9] w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-emerald-50/50 text-emerald-700/70">
        <Building2 className="h-12 w-12" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium">Photos not yet uploaded by owner</p>
      </div>
    );
  }

  const current = images[activeIndex] ?? images[0];
  const prev = () => setActiveIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  const next = () => setActiveIndex((i) => (i === images.length - 1 ? 0 : i + 1));

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          aria-label="Open full-screen photo view"
        >
          <img
            src={optimizeCloudinaryUrl(current.secureUrl, 1200)}
            alt={current.altText || title}
            className="aspect-[16/10] w-full object-cover"
          />
        </button>

        {images.length > 1 ? (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 shadow hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 shadow hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-md bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white">
              {activeIndex + 1} / {images.length}
            </span>
          </>
        ) : null}
      </div>

      {images.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                idx === activeIndex
                  ? 'border-emerald-600'
                  : 'border-transparent opacity-75 hover:opacity-100'
              }`}
              aria-label={`View photo ${idx + 1}`}
            >
              <img
                src={optimizeCloudinaryUrl(img.secureUrl, 240, 160)}
                alt={img.altText || `${title} thumbnail ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}

      {lightboxOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Full photo preview"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close preview"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={optimizeCloudinaryUrl(current.secureUrl, 1600)}
            alt={current.altText || title}
            className="max-h-[90vh] max-w-full rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}
    </div>
  );
}
