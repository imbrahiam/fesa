import { Link, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { SessionUser } from '@/features/auth/auth.schema';
import { m } from '@/paraglide/messages';
import { type SettingsSection, sectionMeta, settingsSections } from '../settings.sections';
import { AppearancePanel } from './appearance-panel';
import { ProfilePanel } from './profile-panel';
import { SecurityPanel } from './security-panel';

/** A floating panel over whatever page is open; `?settings=<section>` opens it. */
export function SettingsDialog({
  user,
  section,
}: {
  user: SessionUser;
  section: SettingsSection | undefined;
}) {
  const navigate = useNavigate();
  const meta = section ? sectionMeta[section] : undefined;

  return (
    <Dialog
      open={section !== undefined}
      onOpenChange={(open) => {
        if (!open) void navigate({ to: '.', search: {}, replace: true });
      }}
    >
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <div className="grid md:min-h-[30rem] md:grid-cols-[13rem_1fr]">
          <div className="flex flex-col gap-4 border-b bg-muted/40 p-4 md:border-r md:border-b-0">
            <div className="space-y-1 px-2 pt-1">
              <DialogTitle>{m.settings_title()}</DialogTitle>
              <DialogDescription className="text-xs">{m.settings_description()}</DialogDescription>
            </div>
            <nav aria-label={m.settings_nav_label()} className="flex gap-1 md:flex-col">
              {settingsSections.map((key) => {
                const { label, icon: Icon } = sectionMeta[key];
                return (
                  <Button
                    key={key}
                    asChild
                    size="sm"
                    variant={key === section ? 'secondary' : 'ghost'}
                    className="justify-start"
                  >
                    <Link
                      to="."
                      search={{ settings: key }}
                      replace
                      aria-current={key === section ? 'page' : undefined}
                    >
                      <Icon />
                      {label()}
                    </Link>
                  </Button>
                );
              })}
            </nav>
          </div>
          {section && meta && (
            <section key={section} className="flex flex-col gap-6 p-6 pr-12">
              <div className="space-y-1">
                <h2 className="font-medium text-lg tracking-tight">{meta.label()}</h2>
                <p className="text-muted-foreground text-sm">{meta.description()}</p>
              </div>
              {section === 'profile' && <ProfilePanel user={user} />}
              {section === 'appearance' && <AppearancePanel />}
              {section === 'security' && <SecurityPanel />}
            </section>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
