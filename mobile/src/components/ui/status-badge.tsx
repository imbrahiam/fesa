import { StyleSheet, View } from 'react-native';
import { radius, spacing, type ThemeColor, useTheme } from '@/core/theme';
import { Text } from './text';

const tones = {
  neutral: { wash: 'muted', ink: 'mutedForeground' },
  warning: { wash: 'warningSoft', ink: 'warning' },
  success: { wash: 'successSoft', ink: 'success' },
  info: { wash: 'infoSoft', ink: 'info' },
} as const satisfies Record<string, { wash: ThemeColor; ink: ThemeColor }>;

type StatusTone = keyof typeof tones;

/** A state in words on a soft wash of its colour. Neutral unless it needs attention. */
export function StatusBadge({
  label,
  tone,
}: {
  readonly label: string;
  readonly tone: StatusTone;
}) {
  const { colors } = useTheme();
  const { wash, ink } = tones[tone];
  return (
    <View style={[styles.badge, { backgroundColor: colors[wash] }]}>
      <View style={[styles.dot, { backgroundColor: colors[ink] }]} />
      <Text variant="caption" tone={ink}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
