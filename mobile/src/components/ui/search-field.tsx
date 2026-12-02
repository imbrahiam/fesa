import { StyleSheet, TextInput, View } from 'react-native';
import { radius, spacing, touchTarget, useTheme } from '@/core/theme';
import { Icon } from './icon';
import { IconButton } from './icon-button';

type Props = {
  readonly label: string;
  readonly clearLabel: string;
  readonly placeholder: string;
  readonly value: string;
  readonly onChangeText: (text: string) => void;
};

/** Where finding is the job: a sunken field with the system search glyph and a one-tap clear. */
export function SearchField({ label, clearLabel, placeholder, value, onChangeText }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.field, { backgroundColor: colors.muted }]}>
      <Icon name={{ ios: 'magnifyingglass', android: 'search' }} tone="mutedForeground" />
      <TextInput
        accessibilityLabel={label}
        accessibilityRole="search"
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        selectionColor={colors.primary}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        style={[styles.input, { color: colors.foreground }]}
      />
      {value ? (
        <IconButton
          icon={{ ios: 'xmark.circle.fill', android: 'cancel' }}
          label={clearLabel}
          onPress={() => onChangeText('')}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: touchTarget,
    borderRadius: radius.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
  },
  input: { flex: 1, fontSize: 16, minHeight: touchTarget, paddingRight: spacing.md },
});
