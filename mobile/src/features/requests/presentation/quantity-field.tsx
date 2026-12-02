import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';
import { radius, spacing, touchTarget, useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';
import { stepQuantity } from '../domain/request-form';

type Props = {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly error?: string | undefined;
};

/** A count: − and + for small changes, the number itself typed for large ones. */
export function QuantityField({ value, onChange, error }: Props) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.destructive : focused ? colors.ring : colors.input;
  return (
    <View style={styles.field}>
      <Text variant="label">{m.mobile_request_quantity()}</Text>
      <View
        style={[styles.box, { borderColor, backgroundColor: focused ? colors.card : colors.muted }]}
      >
        <IconButton
          icon={{ ios: 'minus', android: 'remove' }}
          label={m.mobile_quantity_decrease()}
          onPress={() => onChange(stepQuantity(value, -1))}
        />
        <TextInput
          accessibilityLabel={m.mobile_request_quantity()}
          value={value}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          keyboardType="number-pad"
          selectTextOnFocus
          selectionColor={colors.primary}
          style={[styles.input, { color: colors.foreground }]}
        />
        <IconButton
          icon={{ ios: 'plus', android: 'add' }}
          label={m.mobile_quantity_increase()}
          onPress={() => onChange(stepQuantity(value, 1))}
        />
      </View>
      {error ? (
        <Text variant="caption" tone="destructive">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm - 2 },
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
