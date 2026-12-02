import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { spacing, useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';
import { Button } from './button';
import { Text } from './text';

type Props =
  | { readonly kind: 'loading' }
  | {
      readonly kind: 'empty' | 'error';
      readonly title: string;
      readonly description: string;
      readonly actionLabel?: string;
      readonly onAction?: () => void;
    };

/** Loading, empty and error: every screen that reads data answers all three. */
export function StateView(props: Props) {
  const { colors } = useTheme();
  if (props.kind === 'loading') {
    return (
      <View style={styles.center} accessibilityLabel={m.mobile_loading()}>
        <ActivityIndicator color={colors.mutedForeground} />
      </View>
    );
  }
  return (
    <View style={styles.center}>
      <Text variant="heading" style={styles.text}>
        {props.title}
      </Text>
      <Text tone="mutedForeground" style={styles.text}>
        {props.description}
      </Text>
      {props.actionLabel && props.onAction ? (
        <Button
          label={props.actionLabel}
          variant={props.kind === 'error' ? 'primary' : 'secondary'}
          onPress={props.onAction}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, padding: spacing.xl, gap: spacing.md, justifyContent: 'center' },
  text: { textAlign: 'center' },
});
