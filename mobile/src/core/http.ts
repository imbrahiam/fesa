import { fetch as streamFetch } from 'expo/fetch';
import { z } from 'zod';
import { authClient } from './auth-client';
import { apiUrl } from './config';

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`API responded ${status}`);
  }
}

type Query = Record<string, string | number | undefined>;

/**
 * Every call to the FESA API goes through here: it adds the session cookie, refuses non-2xx
 * answers and parses the body with the contract's schema, so screens only see checked data.
 */
async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  init: { method: 'GET' | 'POST' | 'DELETE'; query?: Query; body?: unknown },
): Promise<T> {
  const url = new URL(path, apiUrl);
  for (const [key, value] of Object.entries(init.query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  const cookie = await authClient.getCookie();
  const response = await fetch(url.toString(), {
    method: init.method,
    headers: {
      Accept: 'application/json',
      ...(cookie ? { Cookie: cookie } : {}),
      ...(init.body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
    // The cookie is set by hand above; `include` would interfere with it.
    credentials: 'omit',
  });
  if (!response.ok) throw new ApiError(response.status);
  return schema.parse(response.status === 204 ? undefined : await response.json());
}

export function apiGet<T>(path: string, schema: z.ZodType<T>, query?: Query): Promise<T> {
  return request(path, schema, { method: 'GET', ...(query ? { query } : {}) });
}

export function apiPost<T>(path: string, schema: z.ZodType<T>, body: unknown): Promise<T> {
  return request(path, schema, { method: 'POST', body });
}

export function apiDelete(path: string, body: unknown) {
  return request(path, z.undefined(), { method: 'DELETE', body });
}

export async function apiEvents(path: string, signal: AbortSignal) {
  const cookie = await authClient.getCookie();
  if (!cookie) throw new ApiError(401);
  const response = await streamFetch(new URL(path, apiUrl).toString(), {
    signal,
    headers: { Accept: 'text/event-stream', Cookie: cookie },
    credentials: 'omit',
  });
  if (
    !response.ok ||
    !response.body ||
    !response.headers.get('content-type')?.startsWith('text/event-stream')
  )
    throw new ApiError(response.status);
  return response.body.getReader();
}
