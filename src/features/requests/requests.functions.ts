import { createServerFn } from '@tanstack/react-start';
import { withRole } from '@/middleware/auth';
import { notifyStatusChange } from '@/server/notifications/push.service';
import { findStaffRequest, findStaffRequests } from '@/server/requests/requests.repository';
import { changeStatus } from '@/server/requests/requests.service';
import { changeStatusSchema, requestIdSchema, staffSearchSchema } from './requests.schema';

export const listRequests = createServerFn({ method: 'GET' })
  .middleware([withRole('sales', 'admin')])
  .validator(staffSearchSchema)
  .handler(({ data }) => findStaffRequests(data));
export const getRequest = createServerFn({ method: 'GET' })
  .middleware([withRole('sales', 'admin')])
  .validator(requestIdSchema)
  .handler(({ data }) => findStaffRequest(data));
export const changeRequestStatus = createServerFn({ method: 'POST' })
  .middleware([withRole('sales', 'admin')])
  .validator(changeStatusSchema.refine((v) => v.note.length > 0))
  .handler(async ({ data, context }) => {
    try {
      await changeStatus({ ...context.user, customerId: null }, data, notifyStatusChange);
      return { ok: true };
    } catch (error) {
      if (error instanceof Response && error.status === 409) return { ok: false };
      throw error;
    }
  });
