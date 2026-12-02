import { ActivityIndicator, Pressable, type PressableProps, StyleSheet } from 'react-native';
import { radius, spacing, touchTarget, useTheme } from '@/core/theme';
import { Text } from './text';

type Props = Omit<PressableProps, 'children'> & {
  readonly label: string;
  readonly variant?: 'primary' | 'secondary' | 'ghost';
  /** While true the button shows progress in place and ignores presses. */
  readonly pending?: boolean;
};

export function Button({ label, variant = 'primary', pending = false, disabled, ...props }: Props) {
  const { colors } = useTheme();
  const inactive = pending || Boolean(disabled);
  const background =
    variant === 'primary' ? colors.primary : variant === 'secondary' ? colors.muted : 'transparent';
  const foreground = variant === 'primary' ? 'primaryForeground' : 'foreground';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, ...(pending ? { busy: true } : {}) }}
      disabled={inactive}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: background, opacity: inactive ? 0.5 : pressed ? 0.8 : 1 },
      ]}
      {...props}
    >
      {pending ? <ActivityIndicator color={colors[foreground]} /> : null}
      <Text variant="label" tone={foreground}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
});
