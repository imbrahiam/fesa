import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { requireApiUser } from '@/server/auth/api-session';
import { findCustomerRequest } from '@/server/requests/requests.repository';

const requestIdSchema = z.coerce.number().int().positive().max(2147483647);

export async function getRequestDetailResponse(
  request: Request,
  requestId: string,
): Promise<Response> {
  try {
    const user = await requireApiUser(request, 'customer');

    if (user.customerId === null) {
      return Response.json({ error: 'forbidden' }, { status: 403 });
    }

    const result = requestIdSchema.safeParse(requestId);

    if (!result.success) {
      return Response.json({ error: 'invalid_input' }, { status: 400 });
    }

    const detail = await findCustomerRequest(user.customerId, result.data, user.id);

    if (!detail) {
      return Response.json({ error: 'not_found' }, { status: 404 });
    }

    return Response.json(detail);
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    throw error;
  }
}

export const Route = createFileRoute('/api/v1/requests/$requestId')({
  server: {
    handlers: {
      GET: ({ request, params }) => getRequestDetailResponse(request, params.requestId),
    },
  },
});
