import { useColorScheme } from 'react-native';

/**
 * The only place colours are written. They mirror the web theme (`src/styles/app.css`): a neutral
 * palette whose light and dark values change together, so screens never branch on the scheme.
 */
const palettes = {
  light: {
    background: '#FFFFFF',
    foreground: '#0A0A0A',
    card: '#FFFFFF',
    muted: '#F5F5F5',
    mutedForeground: '#737373',
    primary: '#171717',
    primaryForeground: '#FAFAFA',
    border: '#E5E5E5',
    ring: '#A1A1A1',
    destructive: '#E7000B',
    success: '#008236',
    warning: '#A65F00',
  },
  dark: {
    background: '#0A0A0A',
    foreground: '#FAFAFA',
    card: '#171717',
    muted: '#262626',
    mutedForeground: '#A1A1A1',
    primary: '#E5E5E5',
    primaryForeground: '#171717',
    border: '#FFFFFF1A',
    ring: '#737373',
    destructive: '#FF6467',
    success: '#05DF72',
    warning: '#FDC700',
  },
} as const;

export type ThemeColor = keyof typeof palettes.light;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 6, md: 8, lg: 10, full: 999 } as const;
/** Platform minimum touch target (44 pt iOS, 48 dp Android): the larger of the two. */
export const touchTarget = 48;

export function useTheme() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, colors: palettes[scheme] } as const;
}
