import type { RequestDetail, RequestStatus } from '@contracts/requests/requests.schema';
import { m } from '@/paraglide/messages';

export const statusLabel: Record<RequestStatus, () => string> = {
  pending: m.request_status_pending,
  in_review: m.request_status_in_review,
  quoted: m.request_status_quoted,
  confirmed: m.request_status_confirmed,
  dispatched: m.request_status_dispatched,
  delivered: m.request_status_delivered,
  cancelled: m.request_status_cancelled,
};

export function requestHistory(history: RequestDetail['history']) {
  return history.map((entry) => {
    const current = statusLabel[entry.toStatus]();
    const label = entry.fromStatus
      ? m.mobile_request_transition({ previous: statusLabel[entry.fromStatus](), current })
      : current;
    return { ...entry, label };
  });
}
