import { describe, expect, it } from 'vitest';
import { hasRole, redirectPathSchema, type SessionUser, signUpSchema } from './auth.schema';

const user: SessionUser = { id: '1', name: 'Carla', email: 'carla@fesa.test', role: 'customer' };

describe('redirectPathSchema', () => {
  it('keeps a path inside the site', () => {
    expect(redirectPathSchema.parse('/dashboard/requests?page=2')).toBe(
      '/dashboard/requests?page=2',
    );
  });

  it.each(['//evil.example', '/\\evil.example', 'https://evil.example', 'dashboard', ''])(
    'drops %j, which could leave the site',
    (value) => {
      expect(redirectPathSchema.parse(value)).toBeUndefined();
    },
  );
});

describe('signUpSchema', () => {
  it('rejects a password shorter than the minimum', () => {
    const result = signUpSchema.safeParse({ name: 'Carla', email: user.email, password: 'short' });
    expect(result.success).toBe(false);
  });

  it('trims the name', () => {
    const result = signUpSchema.parse({
      name: '  Carla Cliente ',
      email: user.email,
      password: 'long-enough-password',
    });
    expect(result.name).toBe('Carla Cliente');
  });
});

describe('hasRole', () => {
  it('allows a listed role and refuses the rest', () => {
    expect(hasRole(user, ['customer', 'admin'])).toBe(true);
    expect(hasRole(user, ['sales', 'admin'])).toBe(false);
  });
});
