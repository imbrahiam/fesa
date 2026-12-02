import { Text as NativeText, StyleSheet, type TextProps } from 'react-native';
import { type ThemeColor, useTheme } from '@/core/theme';

const variants = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  caption: { fontSize: 13, lineHeight: 18 },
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
