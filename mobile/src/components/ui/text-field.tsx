import { type ReactNode, useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import { radius, spacing, touchTarget, useTheme } from '@/core/theme';
import { Text } from './text';

type Props = TextInputProps & {
  readonly label: string;
  readonly hint?: string | undefined;
  /** Says how to fix the value. Shown under the field in place of the hint. */
  readonly error?: string | undefined;
  /** An action inside the field, on its trailing edge (show password, clear). */
  readonly trailing?: ReactNode;
};

export function TextField({ label, hint, error, multiline, trailing, ...props }: Props) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  // Idle fields are a fill only; the outline appears to say focus or error.
  const borderColor = error ? colors.destructive : focused ? colors.ring : 'transparent';

  return (
    <View style={styles.field}>
      <Text variant="label">{label}</Text>
      <View
        style={[
          styles.box,
          { borderColor, backgroundColor: focused ? colors.card : colors.muted },
          focused && !error && styles.focused,
        ]}
      >
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.mutedForeground}
          selectionColor={colors.primary}
          multiline={multiline}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, multiline && styles.multiline, { color: colors.foreground }]}
          {...props}
        />
        {trailing}
      </View>
      {error ? (
        <Text variant="caption" tone="destructive">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption" tone="mutedForeground">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  box: {
    minHeight: touchTarget,
    borderWidth: 1,
    borderRadius: radius.xl,
    flexDirection: 'row',
    alignItems: 'center',
  },
  focused: { borderWidth: 1.5 },
  input: { flex: 1, minHeight: touchTarget, paddingHorizontal: spacing.md, fontSize: 16 },
  multiline: { minHeight: 96, paddingTop: spacing.md, textAlignVertical: 'top' },
});
