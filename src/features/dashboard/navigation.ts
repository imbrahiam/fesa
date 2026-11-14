import { redirect } from '@tanstack/react-router';
import {
  BookOpenIcon,
  Building2Icon,
  ChartColumnIcon,
  ClipboardListIcon,
  LayoutDashboardIcon,
  type LucideIcon,
  PackageIcon,
  UsersIcon,
} from 'lucide-react';
import { hasRole, type SessionUser, type UserRole } from '@/features/auth/auth.schema';
import { m } from '@/paraglide/messages';

const everyone = ['customer', 'sales', 'admin'] as const;
const staff = ['sales', 'admin'] as const;

/**
 * Every area of the panel: where it lives, who may open it, and how the menu names it. The menu,
 * the overview shortcuts and each route's guard read from here, so they cannot disagree.
 */
export const modules = {
  overview: {
    to: '/dashboard',
    label: m.dashboard_nav_overview,
    description: m.overview_subtitle,
    icon: LayoutDashboardIcon,
    roles: everyone,
    group: 'work',
  },
  requests: {
    to: '/dashboard/requests',
    label: m.dashboard_nav_requests,
    description: m.dashboard_requests_description,
    icon: ClipboardListIcon,
    roles: everyone,
    group: 'work',
  },
  catalog: {
    to: '/catalog',
    label: m.nav_catalog,
    description: m.dashboard_catalog_description,
    icon: BookOpenIcon,
    roles: everyone,
    group: 'work',
  },
  products: {
    to: '/dashboard/products',
    label: m.dashboard_nav_products,
    description: m.dashboard_products_description,
    icon: PackageIcon,
    roles: staff,
    group: 'admin',
  },
  customers: {
    to: '/dashboard/customers',
    label: m.dashboard_nav_customers,
    description: m.dashboard_customers_description,
    icon: Building2Icon,
    roles: staff,
    group: 'admin',
  },
  reports: {
    to: '/dashboard/reports',
    label: m.dashboard_nav_reports,
    description: m.dashboard_reports_description,
    icon: ChartColumnIcon,
    roles: staff,
    group: 'admin',
  },
  users: {
    to: '/dashboard/users',
    label: m.dashboard_nav_users,
    description: m.dashboard_users_description,
    icon: UsersIcon,
    roles: ['admin'],
    group: 'admin',
  },
} as const satisfies Record<
  string,
  {
    to: string;
    label: () => string;
    description: () => string;
    icon: LucideIcon;
    roles: ReadonlyArray<UserRole>;
    group: 'work' | 'admin';
  }
>;

export type ModuleKey = keyof typeof modules;

export const moduleGroups = [
  { key: 'work', label: m.dashboard_group_work },
  { key: 'admin', label: m.dashboard_group_admin },
] as const;

export function modulesFor(user: SessionUser) {
  return Object.values(modules).filter((module) => hasRole(user, module.roles));
}

/** A route's `beforeLoad` guard. Hiding a menu entry is not protection; this is. */
export function requireModule(key: ModuleKey, user: SessionUser) {
  if (!hasRole(user, modules[key].roles)) throw redirect({ to: '/dashboard' });
}

export const roleLabels: Record<UserRole, () => string> = {
  customer: m.role_customer,
  sales: m.role_sales,
  admin: m.role_admin,
};
