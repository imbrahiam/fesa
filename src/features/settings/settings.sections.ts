import { type LucideIcon, PaletteIcon, ShieldIcon, UserIcon } from 'lucide-react';
import { z } from 'zod';
import { m } from '@/paraglide/messages';

export const settingsSections = ['profile', 'appearance', 'security'] as const;
export type SettingsSection = (typeof settingsSections)[number];

/** The open section of the settings panel lives in the URL, so it survives a reload and a share. */
export const settingsSearchSchema = z.object({
  settings: z.enum(settingsSections).optional().catch(undefined),
});

export const sectionMeta: Record<
  SettingsSection,
  { label: () => string; description: () => string; icon: LucideIcon }
> = {
  profile: {
    label: m.settings_profile,
    description: m.settings_profile_description,
    icon: UserIcon,
  },
  appearance: {
    label: m.settings_appearance,
    description: m.settings_appearance_description,
    icon: PaletteIcon,
  },
  security: {
    label: m.settings_security,
    description: m.settings_security_description,
    icon: ShieldIcon,
  },
};
