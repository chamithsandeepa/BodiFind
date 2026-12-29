import {
  AVAILABILITY_LABELS,
  PROPERTY_STATUS_LABELS,
  type AvailabilityStatus,
  type PropertyStatus,
} from '@bodifind/contracts';
import { Badge } from '@bodifind/ui';

export function PropertyStatusBadge({ status }: { status: PropertyStatus }) {
  const variant =
    status === 'APPROVED'
      ? 'default'
      : status === 'PENDING_REVIEW'
        ? 'info'
        : status === 'CHANGES_REQUESTED' || status === 'PAUSED' || status === 'EXPIRED'
          ? 'warning'
          : status === 'REJECTED' || status === 'SUSPENDED' || status === 'DELETED'
            ? 'danger'
            : 'neutral';

  return <Badge variant={variant}>{PROPERTY_STATUS_LABELS[status]}</Badge>;
}

export function AvailabilityBadge({ status }: { status: AvailabilityStatus }) {
  const variant =
    status === 'AVAILABLE'
      ? 'default'
      : status === 'LIMITED'
        ? 'warning'
        : status === 'RENTED'
          ? 'danger'
          : 'neutral';

  return <Badge variant={variant}>{AVAILABILITY_LABELS[status]}</Badge>;
}
