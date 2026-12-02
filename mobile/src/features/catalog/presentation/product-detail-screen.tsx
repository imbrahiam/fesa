import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router, Stack } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { radius, spacing, useTheme } from '@/core/theme';
import { useSessionUser } from '@/features/auth/data/session';
import { formatCurrency } from '@/lib/format';
import { m } from '@/paraglide/messages';
import { catalogQueries } from '../data/catalog.queries';
import { availabilityLabel, availabilityTone, categoryLabel } from '../domain/product';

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
        title={m.mobile_product_not_found_title()}
        description={m.mobile_product_not_found_description()}
        actionLabel={m.error_retry()}
        onAction={() => void product.refetch()}
      />
    );
  }

  const item = product.data;
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen options={{ title: item.name }} />
      <View style={[styles.image, { backgroundColor: colors.muted }]}>
        {item.imageUrl ? (
          <Image
            source={item.imageUrl}
            style={styles.image}
            contentFit="contain"
            accessibilityLabel={item.name}
          />
        ) : null}
      </View>
      <View style={styles.block}>
        <Text variant="caption" tone="mutedForeground">
          {item.sku} · {categoryLabel[item.category]()}
        </Text>
        <Text variant="title">{item.name}</Text>
        <Text variant="caption" tone={availabilityTone[item.availability]}>
          {availabilityLabel[item.availability]()}
        </Text>
      </View>
      <View style={styles.block}>
        <Text variant="caption" tone="mutedForeground">
          {m.catalog_reference_price()}
        </Text>
        <Text variant="heading" style={styles.price}>
          {formatCurrency(item.referencePrice)}
        </Text>
      </View>
      {item.description ? <Text>{item.description}</Text> : null}
      {user ? (
        <Button
          label={m.mobile_request_this_product()}
          onPress={() => router.push({ pathname: '/requests/new', params: { productId: item.id } })}
        />
      ) : (
        <Button label={m.mobile_sign_in_to_request()} onPress={() => router.push('/sign-in')} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.xl },
  image: { width: '100%', aspectRatio: 1, borderRadius: radius.lg },
  block: { gap: spacing.xs },
  price: { fontVariant: ['tabular-nums'] },
});
