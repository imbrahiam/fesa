import { Pressable, StyleSheet } from 'react-native';
import { radius, spacing, useTheme } from '@/core/theme';
import { Text } from './text';

type Props = {
  readonly label: string;
  readonly selected?: boolean;
  readonly onPress?: () => void;
};

/** A filter or an enumerated value. Quiet by default; only the selected one is filled. */
export function Chip({ label, selected = false, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected }}
      disabled={!onPress}
      onPress={onPress}
      hitSlop={8}
      style={[
        styles.chip,
        selected
          ? { backgroundColor: colors.selected, borderColor: colors.selected }
          : { borderColor: colors.border },
      ]}
    >
      <Text variant="caption" tone={selected ? 'selectedForeground' : 'foreground'}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
});
