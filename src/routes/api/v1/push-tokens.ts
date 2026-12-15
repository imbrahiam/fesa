import { createFileRoute } from '@tanstack/react-router';
import { and, eq } from 'drizzle-orm';
import { pushTokenSchema } from '@/features/notifications/notifications.schema';
import { requireApiUser } from '@/server/auth/api-session';
import { db } from '@/server/db/client';
import { pushTokens } from '@/server/db/schema';

export const Route = createFileRoute('/api/v1/push-tokens')({
  server: {
    handlers: {
      DELETE: async ({ request }) => {
        try {
          const { id: userId } = await requireApiUser(request);
          const input = pushTokenSchema
            .pick({ token: true })
            .safeParse(await request.json().catch(() => null));
          if (!input.success) return Response.json({ error: 'invalid_input' }, { status: 400 });
          await db
            .delete(pushTokens)
            .where(and(eq(pushTokens.userId, userId), eq(pushTokens.token, input.data.token)));
          return new Response(null, { status: 204 });
        } catch (error) {
          if (error instanceof Response) return error;
          throw error;
        }
      },
      POST: async ({ request }) => {
        try {
          const { id: userId } = await requireApiUser(request);
          const input = pushTokenSchema.safeParse(await request.json().catch(() => null));
          if (!input.success) return Response.json({ error: 'invalid_input' }, { status: 400 });
          await db
            .insert(pushTokens)
            .values({ ...input.data, userId })
            .onConflictDoUpdate({
              target: pushTokens.token,
              set: { userId, platform: input.data.platform },
            });
          return new Response(null, { status: 204 });
        } catch (error) {
          if (error instanceof Response) return error;
          throw error;
        }
      },
    },
  },
});
