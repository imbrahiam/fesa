import MenuView from '@expo/ui/community/menu';
import { StyleSheet, View } from 'react-native';
import { radius, spacing, touchTarget, useTheme } from '@/core/theme';
import { Icon } from './icon';
import { Text } from './text';

type Props<T extends string> = {
  readonly showValue?: boolean;
  readonly label: string;
  readonly options: readonly { readonly value: T; readonly label: string }[];
  readonly value: T;
  /** The value that means "no filter"; any other value fills the button. */
  readonly resetValue: T;
  readonly onChange: (value: T) => void;
};

/**
 * The filter can show the selected value or just the icon beside a search field. It opens the platform's own dropdown (Compose on
 * Android, SwiftUI on iOS), where the current choice carries the checkmark. While a filter is on,
 * the button fills with ink, so the state shows without a badge or a dot.
 */
export function FilterMenu<T extends string>({
  label,
  options,
  value,
  resetValue,
  showValue,
  onChange,
}: Props<T>) {
  const { colors, scheme } = useTheme();
  const active = value !== resetValue;
  const current = options.find((option) => option.value === value);
  return (
    <MenuView
      title={label}
      colorScheme={scheme}
      actions={options.map((option) => ({
        id: option.value,
        title: option.label,
        state: option.value === value ? 'on' : 'off',
      }))}
      onPressAction={({ nativeEvent }) => {
        const picked = options.find((option) => option.value === nativeEvent.event);
        if (picked) onChange(picked.value);
      }}
    >
      <View
        accessible
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current?.label ?? ''}`}
        style={[
          styles.button,
          showValue && styles.pill,
          { backgroundColor: active ? colors.selected : colors.muted },
        ]}
      >
        <Icon
          name={{ ios: 'line.3.horizontal.decrease', android: 'filter_list' }}
          tone={active ? 'selectedForeground' : 'mutedForeground'}
        />
        {showValue && (
          <>
            <Text
              variant="label"
              style={styles.value}
              tone={active ? 'selectedForeground' : 'foreground'}
            >
              {current?.label}
            </Text>
            <Icon
              name={{ ios: 'chevron.down', android: 'keyboard_arrow_down' }}
              size={18}
              tone={active ? 'selectedForeground' : 'mutedForeground'}
            />
          </>
        )}
      </View>
    </MenuView>
  );
}

const styles = StyleSheet.create({
  value: { flexShrink: 1 },
  pill: {
    width: 'auto',
    height: 'auto',
    minHeight: touchTarget,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  button: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
