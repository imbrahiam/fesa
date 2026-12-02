import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { StateView } from '@/components/ui/state-view';
import { StatusBadge } from '@/components/ui/status-badge';
import { Text } from '@/components/ui/text';
import { spacing, useTheme } from '@/core/theme';
import { useSessionUser } from '@/features/auth/data/session';
import { formatCurrency } from '@/lib/format';
import { m } from '@/paraglide/messages';
import { catalogQueries } from '../data/catalog.queries';
import { availabilityLabel, availabilityTone, categoryLabel } from '../domain/product';
import { ProductImage } from './product-image';

export function ProductDetailScreen({ productId }: { readonly productId: number }) {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const product = useQuery(catalogQueries.product(productId, queryClient));
  const { user } = useSessionUser();

  if (product.isPending) return <StateView kind="loading" />;
  if (product.isError) {
    return (
      <StateView
        kind="error"
        icon={{ ios: 'shippingbox', android: 'inventory_2' }}
        title={m.mobile_product_not_found_title()}
        description={m.mobile_product_not_found_description()}
        actionLabel={m.error_retry()}
        onAction={() => void product.refetch()}
      />
    );
  }

  const item = product.data;
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <ProductImage uri={item.imageUrl} label={item.name} aspectRatio={4 / 3} />
        <View style={styles.identity}>
          <Text variant="caption" tone="mutedForeground">
            {item.sku} · {categoryLabel[item.category]()}
          </Text>
          <Text variant="headline" accessibilityRole="header">
            {item.name}
          </Text>
          <View style={styles.priceLine}>
            <View>
              <Text variant="heading" style={styles.figure}>
                {formatCurrency(item.referencePrice)}
              </Text>
              <Text variant="caption" tone="mutedForeground">
                {m.catalog_reference_price()}
              </Text>
            </View>
            <StatusBadge
              label={availabilityLabel[item.availability]()}
              tone={availabilityTone[item.availability]}
            />
          </View>
        </View>
        {item.description ? (
          <View style={[styles.section, { borderTopColor: colors.border }]}>
            <Text variant="label">{m.mobile_product_description()}</Text>
            <Text tone="mutedForeground">{item.description}</Text>
          </View>
        ) : null}
      </ScrollView>
      <BottomBar>
        {user ? (
          <Button
            label={m.mobile_request_this_product()}
            onPress={() =>
              router.push({ pathname: '/requests/new', params: { productId: item.id } })
            }
          />
        ) : (
          <Button label={m.mobile_sign_in_to_request()} onPress={() => router.push('/sign-in')} />
        )}
      </BottomBar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.xl },
  identity: { gap: spacing.sm },
  priceLine: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  figure: { fontVariant: ['tabular-nums'] },
  section: {
    gap: spacing.sm,
    paddingTop: spacing.xl,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
