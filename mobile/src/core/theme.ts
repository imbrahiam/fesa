import { useColorScheme } from 'react-native';

/**
 * The only place colours are written. They mirror the web tokens (`src/styles/app.css`) and follow
 * `DESIGN.md`: warm neutrals for every surface, control and selection; the soft crimson from the
 * logo only for the primary action, focus and links. Light and dark change together, so screens
 * never branch on the scheme. Product photos are drawn on white: `plate` is white in light mode and
 * a soft warm grey in dark mode, and the photo is multiplied onto it so its white becomes the plate.
 * Field focus is neutral (`focus`), so it is never mistaken for the brand or for an error.
 */
const palettes = {
  light: {
    background: '#FEFEFC',
    surface: '#F9F8F7',
    foreground: '#2C2C2B',
    card: '#FEFEFC',
    plate: '#FFFFFF',
    raised: '#FFFFFF',
    onPlate: '#2C2C2B',
    focus: '#6F6F6D',
    muted: '#F4F3F1',
    secondary: '#F1F0EE',
    mutedForeground: '#6F6F6D',
    primary: '#BE4B43',
    primaryPressed: '#9A3932',
    primaryForeground: '#FFFBFA',
    primarySoft: '#FFF4F2',
    primarySoftForeground: '#BE4B43',
    selected: '#2C2C2B',
    selectedForeground: '#FEFEFC',
    border: '#2C2C2B17',
    input: '#2C2C2B21',
    destructive: '#AC3037',
    destructiveSoft: '#FFEEED',
    success: '#2B7440',
    successSoft: '#EAF8EC',
    warning: '#8D5E00',
    warningSoft: '#FCF2E4',
    info: '#1F689D',
    infoSoft: '#E8F5FF',
  },
  dark: {
    background: '#131211',
    surface: '#1E1D1D',
    foreground: '#E6E5E3',
    card: '#1B1A19',
    plate: '#ACAAA7',
    raised: '#32302E',
    onPlate: '#2C2C2B',
    focus: '#9F9E9D',
    muted: '#1E1D1C',
    secondary: '#272625',
    mutedForeground: '#9F9E9D',
    primary: '#BE4B43',
    primaryPressed: '#D9695F',
    primaryForeground: '#FFFBFA',
    primarySoft: '#3B1C19',
    primarySoftForeground: '#FAB1A8',
    selected: '#E6E5E3',
    selectedForeground: '#131211',
    border: '#FFFFFF14',
    input: '#FFFFFF24',
    destructive: '#D15B5C',
    destructiveSoft: '#2E1818',
    success: '#95CEA0',
    successSoft: '#132416',
    warning: '#DFB67D',
    warningSoft: '#291D0B',
    info: '#8DC4F3',
    infoSoft: '#10212F',
  },
} as const;

export type ThemeColor = keyof typeof palettes.light;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
/** Corners grow with the container: thumb (md) < control (xl) < card and sheet (xxl). */
export const radius = { sm: 6, md: 8, lg: 10, xl: 12, xxl: 16, full: 999 } as const;
/** Platform minimum touch target (44 pt iOS, 48 dp Android): the larger of the two. */
export const touchTarget = 48;

export function useTheme() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, colors: palettes[scheme] } as const;
}
