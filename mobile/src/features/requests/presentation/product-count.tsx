import { StyleSheet, View } from 'react-native';
import { CountBadge } from '@/components/ui/count-badge';
import { Text } from '@/components/ui/text';
import { spacing } from '@/core/theme';
import { m } from '@/paraglide/messages';

export function ProductCount({
  count,
  header = false,
}: {
  readonly count: number;
  readonly header?: boolean;
}) {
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
      <CountBadge count={count} />
    </View>
  );
}
const styles = StyleSheet.create({
  group: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
