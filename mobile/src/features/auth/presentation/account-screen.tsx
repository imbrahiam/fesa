import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { authClient } from '@/core/auth-client';
import { queryClient } from '@/core/query-client';
import { spacing, useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';
import { useSessionUser } from '../data/session';
import { roleLabel } from '../domain/role';
import { SignInPrompt } from './sign-in-prompt';

export function AccountScreen() {
  const { colors } = useTheme();
  const { user, isPending } = useSessionUser();

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      {isPending ? (
        <StateView kind="loading" />
      ) : user ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Text variant="title" accessibilityRole="header">
            {m.mobile_tab_account()}
          </Text>
          <View style={styles.identity}>
            <Text variant="heading">{user.name}</Text>
            <Text tone="mutedForeground">{user.email}</Text>
            <View style={styles.role}>
              <Chip label={roleLabel[user.role]()} />
            </View>
          </View>
          <Button
            label={m.user_menu_sign_out()}
            variant="secondary"
            onPress={async () => {
              await authClient.signOut();
              queryClient.clear();
            }}
          />
        </ScrollView>
      ) : (
        <SignInPrompt />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.xl },
  identity: { gap: spacing.xs },
  role: { flexDirection: 'row' },
});
