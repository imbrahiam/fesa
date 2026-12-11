import { signUpSchema } from '@contracts/auth/auth.schema';
import type { z } from 'zod';

export { PASSWORD_MIN_LENGTH } from '@contracts/auth/auth.schema';

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignUpField = keyof SignUpInput;

export type SignUpResult =
  | { readonly ok: true; readonly input: SignUpInput }
  | { readonly ok: false; readonly fields: ReadonlySet<SignUpField> };

/** Checks the new account with the server's own schema; the email is trimmed, the password not. */
export function parseSignUp(values: SignUpInput): SignUpResult {
  const parsed = signUpSchema.safeParse({ ...values, email: values.email.trim() });
  if (parsed.success) return { ok: true, input: parsed.data };
  const fields = new Set<SignUpField>();
  for (const issue of parsed.error.issues) {
    const [field] = issue.path;
    if (field === 'name' || field === 'email' || field === 'password') fields.add(field);
  }
  return { ok: false, fields };
}
