import { Pressable, StyleSheet, View } from 'react-native';
import { radius, spacing, touchTarget, useTheme } from '@/core/theme';
import { Text } from './text';

type Props<T extends string> = {
  readonly label: string;
  readonly options: readonly { readonly value: T; readonly label: string }[];
  readonly value: T;
  readonly onChange: (value: T) => void;
};

/** Two to four exclusive choices. The chosen one lifts onto a card; nothing is coloured. */
export function SegmentedControl<T extends string>({ label, options, value, onChange }: Props<T>) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[styles.track, { backgroundColor: colors.muted }]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[
              styles.segment,
              selected && {
                backgroundColor: colors.raised,
                borderColor: colors.border,
              },
            ]}
          >
            <Text variant="label" tone={selected ? 'foreground' : 'mutedForeground'}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const inset = 3;

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: radius.xl, padding: inset, gap: inset },
  segment: {
    flex: 1,
    minHeight: touchTarget - inset * 2,
    // Concentric with the track: its radius minus the inset.
    borderRadius: radius.xl - inset,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
});
