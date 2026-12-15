import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';
import { radius, spacing, useTheme } from '@/core/theme';
import { requestQueries } from '@/features/requests/data/requests.queries';
import { statusLabel } from '@/features/requests/domain/request-history';
import { m } from '@/paraglide/messages';

type Props = { userId: string; requestId: number; dismiss: () => void };
export function StatusNotice({ userId, requestId, dismiss }: Props) {
  const { colors } = useTheme();
  const { top } = useSafeAreaInsets();
  const { data, isFetching, isError } = useQuery({
    ...requestQueries.detail(userId, requestId, true),
    refetchInterval: false,
    retry: false,
  });
  useEffect(() => {
    const timeout = setTimeout(dismiss, 10000);
    return () => clearTimeout(timeout);
  }, [dismiss]);
  if (!data || isFetching || isError) return null;
  return (
    <View
      style={[
        styles.banner,
        { top: top + spacing.xs, backgroundColor: colors.raised, borderColor: colors.focus },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLiveRegion="polite"
        accessibilityHint={m.mobile_request_detail()}
        style={styles.body}
        onPress={() => {
          dismiss();
          router.navigate({ pathname: '/requests/[requestId]', params: { requestId } });
        }}
      >
        <Text variant="label">{m.push_title({ reference: data.reference })}</Text>
        <Text variant="control" tone="mutedForeground">
          {m.push_body({ state: statusLabel[data.status]() })}
        </Text>
      </Pressable>
      <IconButton
        label={m.ui_close()}
        icon={{ ios: 'xmark', android: 'close' }}
        onPress={dismiss}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  body: { flex: 1, padding: spacing.md, gap: spacing.xs },
});
