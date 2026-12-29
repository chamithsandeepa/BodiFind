'use client';

import * as React from 'react';
import { Flag, X } from 'lucide-react';
import { REPORT_REASON_LABELS, type ReportReason } from '@bodifind/contracts';
import { Alert, Button, Label, Select, Textarea } from '@bodifind/ui';
import { apiFetch } from '@/lib/api';

export function ReportListingButton({ propertyId }: { propertyId: string }) {
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState<ReportReason>('WRONG_PRICE');
  const [description, setDescription] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (description.trim().length < 10) {
      setFeedback({ type: 'error', text: 'Please describe the issue in at least 10 characters.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>(`/properties/${propertyId}/reports`, {
        method: 'POST',
        body: JSON.stringify({ reason, description: description.trim() }),
      });
      setFeedback({
        type: 'success',
        text: res.data?.message || 'Report submitted for moderator review.',
      });
      setDescription('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to submit report right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setFeedback(null);
          setOpen(true);
        }}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-700"
      >
        <Flag className="h-3.5 w-3.5" aria-hidden="true" />
        Report this listing
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Report listing"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Report this listing</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your report is confidential and never shared with the property owner.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close report dialog"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {feedback ? (
              <Alert variant={feedback.type === 'success' ? 'success' : 'danger'} className="mt-4">
                {feedback.text}
              </Alert>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <Label htmlFor="report-reason">Reason</Label>
                <Select
                  id="report-reason"
                  className="mt-1.5"
                  value={reason}
                  onChange={(e) => setReason(e.target.value as ReportReason)}
                >
                  {(Object.entries(REPORT_REASON_LABELS) as Array<[ReportReason, string]>).map(
                    ([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ),
                  )}
                </Select>
              </div>

              <div>
                <Label htmlFor="report-description">Details</Label>
                <Textarea
                  id="report-description"
                  className="mt-1.5"
                  placeholder="Share what seems inaccurate, unavailable, or suspicious..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  minLength={10}
                  maxLength={1000}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Close
                </Button>
                <Button type="submit" variant="destructive" isLoading={submitting}>
                  Submit report
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
