import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { radius, spacing, useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';

export function ProductCount({
  count,
  header = false,
}: {
  readonly count: number;
  readonly header?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={styles.group}
      accessible={header}
      accessibilityRole={header ? 'header' : undefined}
    >
      <Text
        variant={header ? 'heading' : 'control'}
        tone={header ? 'foreground' : 'mutedForeground'}
      >
        {m.mobile_request_products()}
      </Text>
      <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
        <Text variant="figure">{count}</Text>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  group: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  badge: {
    minWidth: spacing.xl,
    minHeight: spacing.xl,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
