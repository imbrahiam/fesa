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
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { backgroundColor: colors.selected, borderColor: colors.selected }
          : { borderColor: colors.input, backgroundColor: pressed ? colors.muted : 'transparent' },
      ]}
    >
      <Text variant="control" tone={selected ? 'selectedForeground' : 'foreground'}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderRadius: radius.full,
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: spacing.md + 2,
  },
});
