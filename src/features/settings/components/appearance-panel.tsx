import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { setTheme, type Theme, useTheme } from '@/lib/theme';
import { m } from '@/paraglide/messages';

const options = [
  { value: 'light', icon: SunIcon, label: m.theme_light },
  { value: 'dark', icon: MoonIcon, label: m.theme_dark },
  { value: 'system', icon: MonitorIcon, label: m.theme_system },
] as const satisfies ReadonlyArray<{ value: Theme; icon: unknown; label: () => string }>;

export function AppearancePanel() {
  const theme = useTheme();
  return (
    <Field>
      <FieldLabel id="theme-label">{m.settings_theme()}</FieldLabel>
      <div role="radiogroup" aria-labelledby="theme-label" className="grid grid-cols-3 gap-2">
        {options.map(({ value, icon: Icon, label }) => (
          <Button
            key={value}
            type="button"
            role="radio"
            aria-checked={theme === value}
            variant={theme === value ? 'secondary' : 'outline'}
            className="h-auto flex-col gap-2 py-4"
            onClick={() => setTheme(value)}
          >
            <Icon />
            {label()}
          </Button>
        ))}
      </div>
    </Field>
  );
}
