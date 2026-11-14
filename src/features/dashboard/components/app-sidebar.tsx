import { Link } from '@tanstack/react-router';
import { BrandMark } from '@/components/brand';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';
import type { SessionUser } from '@/features/auth/auth.schema';
import { m } from '@/paraglide/messages';
import { moduleGroups, modulesFor } from '../navigation';
import { UserMenu } from './user-menu';

export function AppSidebar({ user }: { user: SessionUser }) {
  const allowed = modulesFor(user);
  return (
    <Sidebar variant="floating" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg">
              <Link to="/">
                <span className="flex aspect-square size-8 items-center justify-center">
                  <BrandMark className="size-7" />
                </span>
                <span className="grid flex-1 text-left leading-tight">
                  <span className="truncate font-semibold tracking-tight">FESA</span>
                  <span className="truncate text-muted-foreground text-xs">{m.site_tagline()}</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {moduleGroups.map((group) => {
          const items = allowed.filter((module) => module.group === group.key);
          if (items.length === 0) return null;
          return (
            <SidebarGroup key={group.key}>
              <SidebarGroupLabel>{group.label()}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((module) => (
                    <SidebarMenuItem key={module.to}>
                      <SidebarMenuButton asChild tooltip={module.label()}>
                        <Link
                          to={module.to}
                          activeOptions={{ exact: module.to === '/dashboard' }}
                          activeProps={{ 'data-active': true }}
                        >
                          <module.icon />
                          <span>{module.label()}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>
      <SidebarFooter>
        <UserMenu user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
