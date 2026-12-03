import { StyleSheet } from 'react-native';
import { spacing } from '@/core/theme';
import { Text } from './text';

/**
 * A tab's name, small and centred under the camera, like a native inline title. The tab bar
 * already says where you are, so the title stays quiet and leaves the space to content.
 */
export function ScreenTitle({ title }: { readonly title: string }) {
  return (
    <Text variant="label" accessibilityRole="header" style={styles.title}>
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: { textAlign: 'center', fontWeight: '600', paddingVertical: spacing.md },
});
