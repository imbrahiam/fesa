import { createdRequestSchema } from '@contracts/requests/requests.schema';
import { apiPost } from '@/core/http';
import type { CreateRequestInput } from '../domain/request-draft';

/** `POST /api/v1/requests` is card EN-04: it registers the request for the signed-in customer. */
export function createRequest(input: CreateRequestInput) {
  return apiPost('/api/v1/requests', createdRequestSchema, input);
}
