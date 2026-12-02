import { Pressable, StyleSheet } from 'react-native';
import { touchTarget, useTheme } from '@/core/theme';
import { Icon, type IconName } from './icon';

type Props = {
  readonly icon: IconName;
  /** Read by screen readers: the icon alone has no words. */
  readonly label: string;
  readonly onPress: () => void;
  readonly disabled?: boolean;
};

/** A round, neutral icon action. Draws small, touches at the platform minimum. */
export function IconButton({ icon, label, onPress, disabled = false }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed ? colors.input : 'transparent', opacity: disabled ? 0.4 : 1 },
      ]}
    >
      <Icon name={icon} tone="mutedForeground" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: touchTarget / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
