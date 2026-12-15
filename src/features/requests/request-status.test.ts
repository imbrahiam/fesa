import { expect, it } from 'vitest';
import { canTransition } from './request-status';
import { requestStatuses } from './requests.schema';

for (const role of ['sales', 'admin', 'customer'] as const) {
  for (const type of ['quote', 'order'] as const) {
    it(`checks all transitions for ${role} and ${type}`, () => {
      const path =
        type === 'quote'
          ? ['pending', 'in_review', 'quoted', 'confirmed', 'dispatched', 'delivered']
          : ['pending', 'in_review', 'confirmed', 'dispatched', 'delivered'];
      for (const from of requestStatuses)
        for (const to of requestStatuses) {
          const allowed =
            role === 'customer'
              ? from === 'pending' && to === 'cancelled'
              : (to === 'cancelled' && from !== 'delivered' && from !== 'cancelled') ||
                (from === 'quoted' && to === 'confirmed') ||
                (path.includes(from) && path[path.indexOf(from) + 1] === to);
          expect(canTransition(from, to, role, type)).toBe(allowed);
        }
    });
  }
}
