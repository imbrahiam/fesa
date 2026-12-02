import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing, useTheme } from '@/core/theme';
import { useSessionUser } from '@/features/auth/data/session';
import { SignInPrompt } from '@/features/auth/presentation/sign-in-prompt';
import { m } from '@/paraglide/messages';

/** The list, filters and history arrive with cards BR-07 (screen) and EN-06 (API). */
export function RequestsScreen() {
  const { colors } = useTheme();
  const { user, isPending } = useSessionUser();

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      {isPending ? (
        <StateView kind="loading" />
      ) : user ? (
        <View style={styles.screen}>
          <Text variant="title" accessibilityRole="header" style={styles.title}>
            {m.mobile_requests_title()}
          </Text>
          <StateView
            kind="empty"
            title={m.mobile_requests_empty_title()}
            description={m.mobile_requests_empty_description()}
            actionLabel={m.mobile_requests_browse()}
            onAction={() => router.navigate('/')}
          />
        </View>
      ) : (
        <SignInPrompt />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { padding: spacing.lg },
});
