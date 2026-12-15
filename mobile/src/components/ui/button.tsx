import { ActivityIndicator, Pressable, type PressableProps, StyleSheet } from 'react-native';
import { radius, spacing, touchTarget, useTheme } from '@/core/theme';
import { CountBadge } from './count-badge';
import { Text } from './text';

type Props = Omit<PressableProps, 'children'> & {
  readonly count?: number;
  readonly label: string;
  readonly variant?: 'primary' | 'secondary' | 'ghost';
  /** While true the button shows progress in place and ignores presses. */
  readonly pending?: boolean;
};

export function Button({
  count,
  label,
  variant = 'primary',
  pending = false,
  disabled,
  ...props
}: Props) {
  const { colors } = useTheme();
  const inactive = pending || Boolean(disabled);
  const rest =
    variant === 'primary'
      ? colors.primary
      : variant === 'secondary'
        ? colors.secondary
        : 'transparent';
  const pressedBackground =
    variant === 'primary'
      ? colors.primaryPressed
      : variant === 'secondary'
        ? colors.input
        : colors.muted;
  const foreground = variant === 'primary' ? 'primaryForeground' : 'foreground';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, ...(pending ? { busy: true } : {}) }}
      disabled={inactive}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: pressed && !inactive ? pressedBackground : rest,
          opacity: inactive ? 0.5 : 1,
        },
      ]}
      {...props}
    >
      {pending ? <ActivityIndicator color={colors[foreground]} /> : null}
      <Text variant="label" tone={foreground}>
        {label}
      </Text>
      {count !== undefined && <CountBadge count={count} inverse={variant === 'primary'} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
});
