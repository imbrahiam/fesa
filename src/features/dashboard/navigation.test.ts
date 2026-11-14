import { describe, expect, it } from 'vitest';
import type { SessionUser, UserRole } from '@/features/auth/auth.schema';
import { modulesFor, requireModule } from './navigation';

const as = (role: UserRole): SessionUser => ({ id: '1', name: 'Ana', email: 'a@fesa.test', role });
const paths = (role: UserRole) => modulesFor(as(role)).map((module) => module.to);

describe('modulesFor', () => {
  it('shows a customer only their own areas', () => {
    expect(paths('customer')).toEqual(['/dashboard', '/dashboard/requests', '/catalog']);
  });

  it('keeps user management for administrators', () => {
    expect(paths('sales')).not.toContain('/dashboard/users');
    expect(paths('admin')).toContain('/dashboard/users');
  });
});

describe('requireModule', () => {
  it('lets an allowed role through', () => {
    expect(() => requireModule('users', as('admin'))).not.toThrow();
  });

  it('sends anyone else back to the overview', () => {
    expect(() => requireModule('users', as('sales'))).toThrow();
  });
});
