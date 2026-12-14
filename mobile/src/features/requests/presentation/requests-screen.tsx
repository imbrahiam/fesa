import {
  type RequestStatus,
  type RequestSummary,
  requestStatuses,
} from '@contracts/requests/requests.schema';
import { useInfiniteQuery } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FilterMenu } from '@/components/ui/filter-menu';
import { Icon } from '@/components/ui/icon';
import { ScreenTitle } from '@/components/ui/screen-title';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing, useTheme } from '@/core/theme';
import { useSessionUser } from '@/features/auth/data/session';
import { m } from '@/paraglide/messages';
import { requestQueries } from '../data/requests.queries';
import { statusLabel } from '../domain/request-history';

const requestDate = new Intl.DateTimeFormat('es-DO', {
  dateStyle: 'medium',
  timeZone: 'America/Santo_Domingo',
});
type Choice = RequestStatus | 'all';
const options: readonly { value: Choice; label: string }[] = [
  { value: 'all', label: m.mobile_requests_all() },
  ...requestStatuses.map((value) => ({ value, label: statusLabel[value]() })),
];

function RequestRow({ item }: { readonly item: RequestSummary }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        router.push({ pathname: '/requests/[requestId]', params: { requestId: item.id } })
      }
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.muted }]}
    >
      <View style={styles.content}>
        <View style={styles.line}>
          <Text variant="heading">{item.reference}</Text>
          <Text variant="label">{statusLabel[item.status]()}</Text>
        </View>
        <View style={styles.line}>
          <Text tone="mutedForeground" variant="label">
            {requestDate.format(new Date(item.createdAt))}
          </Text>
          <Text variant="label">{m.mobile_request_products({ count: item.itemCount })}</Text>
        </View>
      </View>
      <Icon name={{ ios: 'chevron.right', android: 'chevron_right' }} tone="mutedForeground" />
    </Pressable>
  );
}

export function RequestsScreen() {
  const { colors } = useTheme();
  const { user } = useSessionUser();
  const [choice, setChoice] = useState<Choice>('all');
  const filtered = choice !== 'all';
  const query = useInfiniteQuery(
    requestQueries.list(user?.id ?? '', filtered ? choice : undefined),
  );
  const { refetch } = query;
  useFocusEffect(
    useCallback(() => {
      if (user?.id) void refetch({ cancelRefetch: false });
    }, [refetch, user?.id]),
  );
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenTitle title={m.mobile_requests_title()} />
      <View style={styles.filter}>
        <Text variant="label">{filtered ? statusLabel[choice]() : m.mobile_requests_all()}</Text>
        <FilterMenu
          label={m.mobile_request_status_label()}
          options={options}
          value={choice}
          resetValue="all"
          onChange={setChoice}
        />
      </View>
      <FlatList
        key={choice}
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <RequestRow item={item} />}
        contentContainerStyle={styles.list}
        refreshing={query.isRefetching}
        onRefresh={() => void refetch()}
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetching && !query.isError) void query.fetchNextPage();
        }}
        ListEmptyComponent={
          query.isPending ? (
            <StateView kind="loading" />
          ) : query.isError ? undefined : (
            <StateView
              kind="empty"
              icon={{ ios: 'doc.text', android: 'description' }}
              title={filtered ? m.mobile_requests_no_match() : m.mobile_requests_empty_title()}
              description={
                filtered ? m.mobile_requests_change_filter() : m.mobile_requests_empty_description()
              }
              actionLabel={filtered ? m.mobile_requests_all() : m.mobile_requests_browse()}
              onAction={() => (filtered ? setChoice('all') : router.navigate('/'))}
            />
          )
        }
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <ActivityIndicator color={colors.mutedForeground} />
          ) : query.isError ? (
            <StateView
              kind="error"
              title={m.error_title()}
              description={m.error_description()}
              actionLabel={m.error_retry()}
              onAction={() => void (query.isFetchNextPageError ? query.fetchNextPage() : refetch())}
            />
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { flexGrow: 1, paddingBottom: spacing.xl },
  filter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  row: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, gap: spacing.sm },
  content: { flex: 1, gap: spacing.xs },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
});
