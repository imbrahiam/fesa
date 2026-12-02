import { Text as NativeText, StyleSheet, type TextProps } from 'react-native';
import { type ThemeColor, useTheme } from '@/core/theme';

const variants = StyleSheet.create({
  title: { fontSize: 30, lineHeight: 36, fontWeight: '600', letterSpacing: -0.6 },
  /** The name of the object a detail screen is about. */
  headline: { fontSize: 24, lineHeight: 30, fontWeight: '600', letterSpacing: -0.4 },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600', letterSpacing: -0.3 },
  body: { fontSize: 16, lineHeight: 23 },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '500', letterSpacing: -0.1 },
  /** Text inside compact controls: chips and filters. */
  control: { fontSize: 14, lineHeight: 18, fontWeight: '500' },
  caption: { fontSize: 13, lineHeight: 18 },
  /** Prices and counts: figures line up in columns. */
  figure: { fontSize: 15, lineHeight: 20, fontWeight: '600', fontVariant: ['tabular-nums'] },
});

type Props = TextProps & {
  readonly variant?: keyof typeof variants;
  readonly tone?: ThemeColor;
};

/** All text in the app. Sizes follow the system font scale (Dynamic Type / font size). */
export function Text({ variant = 'body', tone = 'foreground', style, ...props }: Props) {
  const { colors } = useTheme();
  return <NativeText style={[variants[variant], { color: colors[tone] }, style]} {...props} />;
}
