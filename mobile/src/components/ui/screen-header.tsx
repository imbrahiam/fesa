import { StyleSheet, View } from 'react-native';
import { spacing } from '@/core/theme';
import { Text } from './text';

type Props = {
  readonly title: string;
  readonly subtitle?: string | undefined;
};

/** The large title of a tab: says where you are, with one quiet line of context. */
export function ScreenHeader({ title, subtitle }: Props) {
  return (
    <View style={styles.header}>
      <Text variant="title" accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text tone="mutedForeground">{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.xs },
});
