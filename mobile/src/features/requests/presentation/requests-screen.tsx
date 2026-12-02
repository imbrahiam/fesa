import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/screen-header';
import { StateView } from '@/components/ui/state-view';
import { spacing, useTheme } from '@/core/theme';
import { useSessionUser } from '@/features/auth/data/session';
import { SignInPrompt } from '@/features/auth/presentation/sign-in-prompt';
import { m } from '@/paraglide/messages';

/** The list, filters and history arrive with cards BR-04 (screen) and EN-05 (API). */
export function RequestsScreen() {
  const { colors } = useTheme();
  const { user, isPending } = useSessionUser();

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <ScreenHeader title={m.mobile_requests_title()} />
      </View>
      {isPending ? (
        <StateView kind="loading" />
      ) : user ? (
        <StateView
          kind="empty"
          icon={{ ios: 'doc.text', android: 'description' }}
          title={m.mobile_requests_empty_title()}
          description={m.mobile_requests_empty_description()}
          actionLabel={m.mobile_requests_browse()}
          onAction={() => router.navigate('/')}
        />
      ) : (
        <SignInPrompt />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
});
