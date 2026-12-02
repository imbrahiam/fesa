import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { authClient } from '@/core/auth-client';
import { queryClient } from '@/core/query-client';
import { radius, spacing, useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';
import { useSessionUser } from '../data/session';
import { initials } from '../domain/initials';
import { roleLabel } from '../domain/role';
import { SignInPrompt } from './sign-in-prompt';

/** Label left, value right, sharing one edge. */
function InfoRow({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <View style={styles.row}>
      <Text tone="mutedForeground">{label}</Text>
      <Text numberOfLines={1} style={styles.value}>
        {value}
      </Text>
    </View>
  );
}

export function AccountScreen() {
  const { colors } = useTheme();
  const { user, isPending } = useSessionUser();

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <ScreenHeader title={m.mobile_tab_account()} />
      </View>
      {isPending ? (
        <StateView kind="loading" />
      ) : user ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.identity}>
            <View style={[styles.avatar, { backgroundColor: colors.muted }]}>
              <Text variant="heading" tone="mutedForeground">
                {initials(user.name)}
              </Text>
            </View>
            <View style={styles.identityText}>
              <Text variant="heading">{user.name}</Text>
              <Text tone="mutedForeground" numberOfLines={1}>
                {user.email}
              </Text>
            </View>
          </View>
          <View style={[styles.group, { borderColor: colors.border }]}>
            <InfoRow label={m.settings_role()} value={roleLabel[user.role]()} />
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

const avatarSize = 56;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  content: { padding: spacing.lg, gap: spacing.xl },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  avatar: {
    width: avatarSize,
    height: avatarSize,
    borderRadius: avatarSize / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityText: { flex: 1, gap: 2 },
  group: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.xxl, overflow: 'hidden' },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  value: { flexShrink: 1, textAlign: 'right' },
});
