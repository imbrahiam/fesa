import { describe, expect, it } from 'vitest';
import { PASSWORD_MIN_LENGTH, parseSignUp } from './sign-up';

const valid = {
  name: ' Carla Cliente ',
  email: ' carla@ejemplo.test ',
  password: 'x'.repeat(PASSWORD_MIN_LENGTH),
};

describe('parseSignUp', () => {
  it('accepts a full name, an email and a long enough password, trimmed', () => {
    expect(parseSignUp(valid)).toEqual({
      ok: true,
      input: { name: 'Carla Cliente', email: 'carla@ejemplo.test', password: valid.password },
    });
  });

  it('names every field that needs fixing', () => {
    const result = parseSignUp({ name: 'C', email: 'carla', password: 'corta' });
    expect(result.ok ? [] : [...result.fields].sort()).toEqual(['email', 'name', 'password']);
  });

  it('refuses a password one character short of the minimum', () => {
    const result = parseSignUp({ ...valid, password: 'x'.repeat(PASSWORD_MIN_LENGTH - 1) });
    expect(result.ok ? [] : [...result.fields]).toEqual(['password']);
  });
});
