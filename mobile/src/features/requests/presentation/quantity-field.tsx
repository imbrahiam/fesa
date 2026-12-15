import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { IconButton } from '@/components/ui/icon-button';
import { radius, touchTarget, useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';
import { stepQuantity } from '../domain/request-draft';

type Props = {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly invalid: boolean;
  readonly label: string;
};

export function QuantityField({ value, onChange, invalid, label }: Props) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = invalid ? colors.destructive : focused ? colors.focus : 'transparent';
  return (
    <View
      style={[styles.box, { borderColor, backgroundColor: focused ? colors.card : colors.muted }]}
    >
      <IconButton
        icon={{ ios: 'minus', android: 'remove' }}
        label={m.mobile_quantity_decrease()}
        onPress={() => onChange(stepQuantity(value, -1))}
      />
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        selectTextOnFocus
        selectionColor={colors.focus}
        style={[styles.input, { color: colors.foreground }]}
      />
      <IconButton
        icon={{ ios: 'plus', android: 'add' }}
        label={m.mobile_quantity_increase()}
        onPress={() => onChange(stepQuantity(value, 1))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    minHeight: touchTarget,
    borderWidth: 1,
    borderRadius: radius.xl,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minHeight: touchTarget,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
