import { createFileRoute } from '@tanstack/react-router';
import { createRequestSchema, requestListSearchSchema } from '@/features/requests/requests.schema';
import { requireApiUser } from '@/server/auth/api-session';
import { listCustomerRequests } from '@/server/requests/requests.repository';
import { createRequest } from '@/server/requests/requests.service';

export async function getRequestsResponse(request: Request): Promise<Response> {
  try {
    const user = await requireApiUser(request, 'customer');

    if (user.customerId === null) {
      return Response.json({ error: 'forbidden' }, { status: 403 });
    }

    const result = requestListSearchSchema.safeParse(
      Object.fromEntries(new URL(request.url).searchParams),
    );

    if (!result.success) {
      return Response.json({ error: 'invalid_input' }, { status: 400 });
    }

    const page = await listCustomerRequests(user.customerId, result.data);

    return Response.json(page);
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    throw error;
  }
}

export async function postRequestResponse(request: Request): Promise<Response> {
  try {
    const user = await requireApiUser(request, 'customer');

    if (user.customerId === null) {
      return Response.json({ error: 'forbidden' }, { status: 403 });
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return Response.json({ error: 'invalid_input' }, { status: 400 });
    }

    const result = createRequestSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: 'invalid_input' }, { status: 400 });
    }

    const created = await createRequest(user, result.data);

    return Response.json(created, { status: 201 });
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    throw error;
  }
}

export const Route = createFileRoute('/api/v1/requests')({
  server: {
    handlers: {
      GET: ({ request }) => getRequestsResponse(request),
      POST: ({ request }) => postRequestResponse(request),
    },
  },
});
