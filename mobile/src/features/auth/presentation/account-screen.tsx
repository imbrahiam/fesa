import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/ui/icon';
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

const avatarSize = 56;
const rowHeight = 52;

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
            <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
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

          {/* One group: facts first, the action last, split by hairlines inside only. */}
          <View
            style={[styles.group, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <View style={[styles.row, { borderBottomColor: colors.border }, styles.divided]}>
              <Text tone="mutedForeground">{m.settings_role()}</Text>
              <Text>{roleLabel[user.role]()}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={async () => {
                await authClient.signOut();
                queryClient.clear();
              }}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.muted }]}
            >
              <Text>{m.user_menu_sign_out()}</Text>
              <Icon
                name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout' }}
                tone="mutedForeground"
              />
            </Pressable>
          </View>
        </ScrollView>
      ) : (
        <SignInPrompt />
      )}
    </SafeAreaView>
  );
}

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
    minHeight: rowHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  divided: { borderBottomWidth: StyleSheet.hairlineWidth },
});
