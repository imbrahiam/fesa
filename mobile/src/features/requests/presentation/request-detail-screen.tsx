import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { reachableUrl } from '@/core/config';
import { ApiError } from '@/core/http';
import { spacing, useTheme } from '@/core/theme';
import { useSessionUser } from '@/features/auth/data/session';
import { ProductImage } from '@/features/catalog/presentation/product-image';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { m } from '@/paraglide/messages';
import { requestQueries } from '../data/requests.queries';
import { requestHistory, statusLabel } from '../domain/request-history';

export function RequestDetailScreen({ requestId }: { readonly requestId: number }) {
  const { colors } = useTheme();
  const { user } = useSessionUser();
  const query = useQuery({
    ...requestQueries.detail(user?.id ?? '', requestId),
    refetchOnMount: 'always',
  });
  const request = query.data;
  if (!requestId || (query.error instanceof ApiError && query.error.status === 404))
    return (
      <StateView
        kind="empty"
        title={m.mobile_request_missing()}
        description={m.mobile_request_missing_description()}
        actionLabel={m.mobile_request_view_all()}
        onAction={() => router.dismissTo('/requests')}
      />
    );
  if (query.isError)
    return (
      <StateView
        kind="error"
        title={m.error_title()}
        description={m.error_description()}
        actionLabel={m.error_retry()}
        onAction={() => void query.refetch()}
      />
    );
  if (!request) return <StateView kind="loading" />;
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />
      }
    >
      <View style={styles.group}>
        <Text variant="label" tone="mutedForeground">
          {request.type === 'quote' ? m.request_type_quote() : m.request_type_order()}
        </Text>
        <Text accessibilityRole="header" selectable variant="headline">
          {request.reference}
        </Text>
        <Text>{statusLabel[request.status]()}</Text>
      </View>
      <View style={styles.group}>
        <Text accessibilityRole="header" variant="heading">
          {m.mobile_request_products({ count: request.items.length })}
        </Text>
        {request.items.map((item) => (
          <View key={item.productId} style={styles.line}>
            <ProductImage uri={item.imageUrl ? reachableUrl(item.imageUrl) : null} size={56} />
            <View style={styles.description}>
              <Text variant="label">{item.productName}</Text>
              <Text variant="figure">
                {m.mobile_request_units({
                  quantity: item.quantity,
                  price: formatCurrency(item.referencePrice),
                })}
              </Text>
            </View>
          </View>
        ))}
      </View>
      {request.comment ? (
        <View style={styles.group}>
          <Text accessibilityRole="header" variant="heading">
            {m.mobile_request_note()}
          </Text>
          <Text>{request.comment}</Text>
        </View>
      ) : null}
      <View style={styles.group}>
        <Text accessibilityRole="header" variant="heading">
          {m.mobile_request_history()}
        </Text>
        {requestHistory(request.history).map((event) => (
          <View
            key={`${event.createdAt}-${event.toStatus}`}
            style={[styles.event, { borderLeftColor: colors.border }]}
          >
            <Text variant="label">{event.label}</Text>
            <Text tone="mutedForeground">{formatDateTime(event.createdAt)}</Text>
            <Text>{event.changedByName}</Text>
            {event.note ? <Text>{event.note}</Text> : null}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.xl, paddingBottom: spacing.xxl },
  group: { gap: spacing.sm },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  description: { flex: 1, gap: spacing.xs },
  event: {
    borderLeftWidth: 2,
    paddingLeft: spacing.md,
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
});
