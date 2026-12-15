import type { UserRole } from '@/features/auth/auth.schema';
import type { RequestStatus, RequestType } from './requests.schema';

export function canTransition(
  from: RequestStatus,
  to: RequestStatus,
  role: UserRole,
  type: RequestType,
) {
  if (role === 'customer') return from === 'pending' && to === 'cancelled';
  if (from === 'delivered' || from === 'cancelled') return false;
  if (to === 'cancelled') return true;
  const next = {
    pending: 'in_review',
    in_review: type === 'quote' ? 'quoted' : 'confirmed',
    quoted: 'confirmed',
    confirmed: 'dispatched',
    dispatched: 'delivered',
  };
  return next[from] === to;
}
