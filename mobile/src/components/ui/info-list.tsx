import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { radius, spacing, type ThemeColor, useTheme } from '@/core/theme';
import { Text } from './text';

/** Facts as label and value on one soft surface; spacing separates the rows, not lines. */
export function InfoList({ children }: { readonly children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={[styles.list, { backgroundColor: colors.muted }]}>{children}</View>;
}

type RowProps = {
  readonly label: string;
  readonly value: string;
  readonly tone?: ThemeColor;
};

export function InfoRow({ label, value, tone = 'foreground' }: RowProps) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text tone="mutedForeground">{label}</Text>
      <Text tone={tone} numberOfLines={1} style={styles.value}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { borderRadius: radius.xxl, paddingVertical: spacing.sm },
  row: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  value: { flexShrink: 1, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
