import { m } from '@/paraglide/messages';

const messagesByCode: Record<string, () => string> = {
  INVALID_EMAIL_OR_PASSWORD: m.auth_error_credentials,
  USER_ALREADY_EXISTS: m.auth_error_exists,
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: m.auth_error_exists,
  INVALID_PASSWORD: m.auth_error_current_password,
};

/** A failed call to the auth API, carrying the text to show the person. */
export class AuthError extends Error {
  constructor(code: string | undefined) {
    super((code ? messagesByCode[code] : undefined)?.() ?? m.auth_error_generic());
    this.name = 'AuthError';
  }
}

/** Unwraps an auth client result, so a mutation fails when the API refuses. */
export function unwrap<T>(result: { data: T; error: { code?: string | undefined } | null }): T {
  if (result.error) throw new AuthError(result.error.code);
  return result.data;
}
