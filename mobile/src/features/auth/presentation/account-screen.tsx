import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { InfoList, InfoRow } from '@/components/ui/info-list';
import { ScreenTitle } from '@/components/ui/screen-title';
import { Text } from '@/components/ui/text';
import { authClient } from '@/core/auth-client';
import { queryClient } from '@/core/query-client';
import { spacing, useTheme } from '@/core/theme';
import { unsubscribe } from '@/features/notifications/data/registration';
import { m } from '@/paraglide/messages';
import { useSessionUser } from '../data/session';
import { initials } from '../domain/initials';
import { roleLabel } from '../domain/role';

const avatarSize = 72;

export function AccountScreen() {
  const { colors } = useTheme();
  const { user } = useSessionUser();
  // Signing out swaps the whole app for the sign-in screen; nothing to draw in between.
  if (!user) return null;

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenTitle title={m.mobile_tab_account()} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.identity}>
          <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
            <Text variant="headline" tone="mutedForeground">
              {initials(user.name)}
            </Text>
          </View>
          <Text variant="heading">{user.name}</Text>
        </View>
        <InfoList>
          <InfoRow label={m.auth_email()} value={user.email} />
          <InfoRow label={m.settings_role()} value={roleLabel[user.role]()} />
        </InfoList>
        <Button
          label={m.user_menu_sign_out()}
          variant="secondary"
          onPress={async () => {
            await unsubscribe().catch(() => undefined);
            await authClient.signOut();
            queryClient.clear();
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.xl },
  identity: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.md },
  avatar: {
    width: avatarSize,
    height: avatarSize,
    borderRadius: avatarSize / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
