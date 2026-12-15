import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { requestIdSchema } from '@/features/requests/requests.schema';
import { requireApiUser } from '@/server/auth/api-session';
import { notifyStatusChange } from '@/server/notifications/push.service';
import { findCustomerRequest } from '@/server/requests/requests.repository';
import { changeStatus } from '@/server/requests/requests.service';

export const Route = createFileRoute('/api/v1/requests/$requestId/cancel')({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        try {
          const user = await requireApiUser(request, 'customer');
          if (user.customerId === null)
            return Response.json({ error: 'forbidden' }, { status: 403 });
          const id = requestIdSchema.safeParse(Number(params.requestId));
          const body = z
            .object({ note: z.string().trim().max(500).optional() })
            .safeParse(await request.json().catch(() => null));
          if (!id.success || !body.success)
            return Response.json({ error: 'invalid_input' }, { status: 400 });
          await changeStatus(
            user,
            {
              requestId: id.data,
              to: 'cancelled',
              note: body.data.note ?? '',
            },
            notifyStatusChange,
          );
          return Response.json(await findCustomerRequest(user.customerId, id.data));
        } catch (error) {
          if (error instanceof Response) return error;
          throw error;
        }
      },
    },
  },
});
