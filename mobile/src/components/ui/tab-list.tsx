import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, useTheme } from '@/core/theme';

export function useTabClearance() {
  const { bottom } = useSafeAreaInsets();
  return Platform.OS === 'ios' ? Math.max(bottom, spacing.xxl * 2) + spacing.md : spacing.sm;
}

export function ListFade() {
  const { colors } = useTheme();
  if (Platform.OS !== 'ios') return null;
  return (
    <View
      pointerEvents="none"
      style={[
        styles.fade,
        {
          backgroundImage: `linear-gradient(to bottom, ${colors.background}, ${colors.background}00)`,
        },
      ]}
    />
  );
}
const styles = StyleSheet.create({
  fade: { position: 'absolute', top: 0, left: 0, right: 0, height: spacing.lg },
});
