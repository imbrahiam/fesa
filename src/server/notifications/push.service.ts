import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { m } from '@/paraglide/messages';
import { db } from '../db/client';
import { pushTokens, requests, users } from '../db/schema';
import { logger } from '../logger';

type Message = { to: string; title: string; body: string; data: { requestId: number } };
const result = z.object({
  data: z.object({
    status: z.enum(['ok', 'error']),
    details: z.object({ error: z.string().optional() }).optional(),
  }),
});
async function sendExpo(message: Message) {
  const response = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error('Push service unavailable');
  return result.parse(await response.json()).data;
}
export async function notifyStatusChange(requestId: number, send = sendExpo) {
  const devices = await db
    .select({
      id: pushTokens.id,
      userId: pushTokens.userId,
      token: pushTokens.token,
      reference: requests.reference,
      status: requests.status,
    })
    .from(requests)
    .innerJoin(users, eq(users.customerId, requests.customerId))
    .innerJoin(pushTokens, eq(pushTokens.userId, users.id))
    .where(and(eq(requests.id, requestId), eq(users.role, 'customer')));
  await Promise.all(
    devices.map(async (device) => {
      try {
        const ticket = await send({
          to: device.token,
          title: m.push_title({ reference: device.reference }),
          body: m.push_body({ state: m[`request_status_${device.status}`]() }),
          data: { requestId },
        });
        if (ticket.status === 'error') {
          if (ticket.details?.error === 'DeviceNotRegistered')
            await db
              .delete(pushTokens)
              .where(and(eq(pushTokens.id, device.id), eq(pushTokens.userId, device.userId)));
          else logger.warn({ requestId }, 'push rejected');
        }
      } catch {
        logger.warn({ requestId }, 'push unavailable');
      }
    }),
  );
}
