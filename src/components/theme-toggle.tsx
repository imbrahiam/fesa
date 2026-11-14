import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { setTheme, type Theme, useTheme } from '@/lib/theme';
import { m } from '@/paraglide/messages';

const options = [
  { value: 'light', icon: SunIcon, label: m.theme_light },
  { value: 'dark', icon: MoonIcon, label: m.theme_dark },
  { value: 'system', icon: MonitorIcon, label: m.theme_system },
] as const satisfies ReadonlyArray<{ value: Theme; icon: unknown; label: () => string }>;

export function ThemeToggle() {
  const theme = useTheme();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={m.theme_toggle()}>
          <SunIcon className="dark:hidden" />
          <MoonIcon className="hidden dark:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={theme}
          onValueChange={(value) => {
            const option = options.find((candidate) => candidate.value === value);
            if (option) setTheme(option.value);
          }}
        >
          {options.map(({ value, icon: Icon, label }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              <Icon />
              {label()}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
