import {
  type RequestStatus,
  type RequestSummary,
  requestStatuses,
} from '@contracts/requests/requests.schema';
import { useInfiniteQuery } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { memo, useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { FilterMenu } from '@/components/ui/filter-menu';
import { Icon } from '@/components/ui/icon';
import { ScreenTitle } from '@/components/ui/screen-title';
import { StateView } from '@/components/ui/state-view';
import { ListFade, useTabClearance } from '@/components/ui/tab-list';
import { Text } from '@/components/ui/text';
import { radius, spacing, useTheme } from '@/core/theme';
import { useSessionUser } from '@/features/auth/data/session';
import { m } from '@/paraglide/messages';
import { requestQueries } from '../data/requests.queries';
import { statusLabel } from '../domain/request-history';
import { requestListState } from '../domain/request-list-state';
import { ProductCount } from './product-count';

const requestDate = new Intl.DateTimeFormat('es-DO', {
  dateStyle: 'medium',
  timeZone: 'America/Santo_Domingo',
});
type Choice = RequestStatus | 'all';
const options: readonly { value: Choice; label: string }[] = [
  { value: 'all', label: m.mobile_requests_all() },
  ...requestStatuses.map((value) => ({ value, label: statusLabel[value]() })),
];

const RequestRow = memo(function RequestRow({ item }: { readonly item: RequestSummary }) {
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
          <ProductCount count={item.itemCount} />
        </View>
      </View>
      <Icon name={{ ios: 'chevron.right', android: 'chevron_right' }} tone="mutedForeground" />
    </Pressable>
  );
});

function renderRequest({ item }: { item: RequestSummary }) {
  return <RequestRow item={item} />;
}

export function RequestsScreen() {
  const { colors } = useTheme();
  const clearance = useTabClearance();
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
  const items = useMemo(() => query.data?.pages.flatMap((page) => page.items) ?? [], [query.data]);
  const state = requestListState({
    hasRows: items.length > 0,
    isPending: query.isPending,
    isError: query.isError,
    isFetching: query.isFetching,
    isFetchNextPageError: query.isFetchNextPageError,
  });
  const retry = () => void (state === 'page-error' ? query.fetchNextPage() : refetch());
  const notice =
    state === 'page-error' || state === 'refresh-error' ? (
      <View style={[styles.notice, { backgroundColor: colors.surface }]}>
        <Text style={styles.noticeText} variant="control" accessibilityLiveRegion="polite">
          {state === 'page-error'
            ? m.mobile_requests_page_error()
            : m.mobile_requests_refresh_error()}
        </Text>
        <Button label={m.error_retry()} variant="secondary" onPress={retry} />
      </View>
    ) : undefined;
  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenTitle title={m.mobile_requests_title()} />
      <View style={styles.filter}>
        <View style={[styles.pill, { backgroundColor: colors.muted }]}>
          <Text variant="control">
            {filtered ? statusLabel[choice]() : m.mobile_requests_all()}
          </Text>
        </View>
        <FilterMenu
          label={m.mobile_request_status_label()}
          options={options}
          value={choice}
          resetValue="all"
          onChange={setChoice}
        />
      </View>
      {state === 'refresh-error' ? notice : null}
      <View style={styles.screen}>
        <FlatList
          key={choice}
          data={items}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderRequest}
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={[styles.list, { paddingBottom: clearance + spacing.lg }]}
          refreshing={query.isRefetching && items.length > 0}
          onRefresh={() => {
            if (!query.isFetching) void refetch();
          }}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetching && !query.isError)
              void query.fetchNextPage({ cancelRefetch: false });
          }}
          ListEmptyComponent={
            state === 'loading' ? (
              <StateView kind="loading" />
            ) : state === 'error' ? (
              <StateView
                kind="error"
                title={m.error_title()}
                description={m.error_description()}
                actionLabel={m.error_retry()}
                onAction={retry}
              />
            ) : (
              <StateView
                kind="empty"
                icon={{ ios: 'doc.text', android: 'description' }}
                title={filtered ? m.mobile_requests_no_match() : m.mobile_requests_empty_title()}
                description={
                  filtered
                    ? m.mobile_requests_change_filter()
                    : m.mobile_requests_empty_description()
                }
                actionLabel={filtered ? m.mobile_requests_all() : m.mobile_requests_browse()}
                onAction={() => (filtered ? setChoice('all') : router.navigate('/'))}
              />
            )
          }
          ListFooterComponent={
            query.isFetchingNextPage ? (
              <ActivityIndicator color={colors.mutedForeground} />
            ) : state === 'page-error' ? (
              notice
            ) : undefined
          }
        />
        <ListFade />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { flexGrow: 1, paddingTop: spacing.xs },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  noticeText: { flex: 1 },
  pill: {
    flexShrink: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  filter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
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
