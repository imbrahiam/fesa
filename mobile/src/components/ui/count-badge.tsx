import { StyleSheet, View } from 'react-native';
import { radius, spacing, useTheme } from '@/core/theme';
import { Text } from './text';

export function CountBadge({
  count,
  inverse = false,
}: {
  readonly count: number;
  readonly inverse?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: inverse ? colors.primaryForeground : colors.secondary },
      ]}
    >
      <Text variant="figure" tone={inverse ? 'primary' : 'foreground'}>
        {count}
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  badge: {
    minWidth: spacing.xl,
    minHeight: spacing.xl,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
