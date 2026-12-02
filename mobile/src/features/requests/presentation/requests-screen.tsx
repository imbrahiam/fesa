import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenTitle } from '@/components/ui/screen-title';
import { StateView } from '@/components/ui/state-view';
import { useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';

/** The list, filters and history arrive with cards BR-04 (screen) and EN-05 (API). */
export function RequestsScreen() {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenTitle title={m.mobile_requests_title()} />
      <StateView
        kind="empty"
        icon={{ ios: 'doc.text', android: 'description' }}
        title={m.mobile_requests_empty_title()}
        description={m.mobile_requests_empty_description()}
        actionLabel={m.mobile_requests_browse()}
        onAction={() => router.navigate('/')}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
