import {
  createdRequestSchema,
  type RequestListSearch,
  requestDetailSchema,
  requestPageSchema,
} from '@contracts/requests/requests.schema';
import { apiGet, apiPost } from '@/core/http';
import type { CreateRequestInput } from '../domain/request-draft';

/** `POST /api/v1/requests` is card EN-04: it registers the request for the signed-in customer. */
export function createRequest(input: CreateRequestInput) {
  return apiPost('/api/v1/requests', createdRequestSchema, input);
}

export function fetchRequests(search: RequestListSearch) {
  return apiGet('/api/v1/requests', requestPageSchema, search);
}

export function fetchRequest(id: number) {
  return apiGet(`/api/v1/requests/${id}`, requestDetailSchema);
}

export function cancelRequest(id: number) {
  return apiPost(`/api/v1/requests/${id}/cancel`, requestDetailSchema, {});
}
