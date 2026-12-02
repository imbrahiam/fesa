import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { spacing, useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';
import { Button } from './button';
import type { IconName } from './icon';
import { IconTile } from './icon-tile';
import { Text } from './text';

type Props =
  | { readonly kind: 'loading' }
  | {
      readonly kind: 'empty' | 'error';
      readonly title: string;
      readonly icon?: IconName;
      /** `success` for a finished task shown in place of its form. */
      readonly tone?: 'neutral' | 'success';
      readonly description: string;
      readonly actionLabel?: string;
      /** The action is the screen's one way forward (sign in), so it takes the primary colour. */
      readonly primaryAction?: boolean;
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
      {props.icon ? <IconTile name={props.icon} size="lg" tone={props.tone ?? 'neutral'} /> : null}
      <Text variant="heading" style={styles.text}>
        {props.title}
      </Text>
      <Text tone="mutedForeground" style={[styles.text, styles.description]}>
        {props.description}
      </Text>
      {props.actionLabel && props.onAction ? (
        <View style={styles.action}>
          <Button
            label={props.actionLabel}
            variant={props.kind === 'error' || props.primaryAction ? 'primary' : 'secondary'}
            onPress={props.onAction}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    padding: spacing.xl,
    gap: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { textAlign: 'center' },
  description: { maxWidth: 320 },
  action: { marginTop: spacing.md, minWidth: 200 },
});
