import { z } from 'zod';

export const userRoles = ['customer', 'sales', 'admin'] as const;
export const userRoleSchema = z.enum(userRoles);
export type UserRole = z.infer<typeof userRoleSchema>;

export const PASSWORD_MIN_LENGTH = 10;

/** What the interface may know about whoever is signed in. */
export const sessionUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  role: userRoleSchema,
});
export type SessionUser = z.infer<typeof sessionUserSchema>;

const email = z.email().max(254);
const name = z.string().trim().min(2).max(120);
const newPassword = z.string().min(PASSWORD_MIN_LENGTH).max(128);

export const signInSchema = z.object({
  email,
  password: z.string().min(1),
});

export const signUpSchema = z.object({ name, email, password: newPassword });

export const profileSchema = z.object({ name });

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword,
});

/** Where to go after signing in: only a path inside this site, never another origin. */
export const redirectPathSchema = z
  .string()
  .regex(/^\/(?![/\\])/)
  .optional()
  .catch(undefined);

export function hasRole(user: SessionUser, roles: ReadonlyArray<UserRole>) {
  return roles.includes(user.role);
}
