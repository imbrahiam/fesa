import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { InfoList, InfoRow } from '@/components/ui/info-list';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing, useTheme } from '@/core/theme';
import { formatCurrency } from '@/lib/format';
import { m } from '@/paraglide/messages';
import { catalogQueries } from '../data/catalog.queries';
import { availabilityLabel, availabilityTone, categoryLabel } from '../domain/product';
import { ProductImage } from './product-image';

export function ProductDetailScreen({ productId }: { readonly productId: number }) {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const product = useQuery(catalogQueries.product(productId, queryClient));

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
        <Pressable
          accessibilityRole="imagebutton"
          accessibilityLabel={m.mobile_photo_open()}
          disabled={!item.imageUrl}
          onPress={() =>
            router.push({ pathname: '/photo/[productId]', params: { productId: item.id } })
          }
          style={({ pressed }) => pressed && styles.pressed}
        >
          <ProductImage uri={item.imageUrl} aspectRatio={4 / 3} />
        </Pressable>
        <Text variant="headline" accessibilityRole="header">
          {item.name}
        </Text>
        <InfoList>
          <InfoRow
            label={m.catalog_reference_price()}
            value={formatCurrency(item.referencePrice)}
          />
          <InfoRow
            label={m.mobile_product_availability()}
            value={availabilityLabel[item.availability]()}
            tone={availabilityTone[item.availability] === 'warning' ? 'warning' : 'foreground'}
          />
          <InfoRow label={m.mobile_product_code()} value={item.sku} />
          <InfoRow label={m.mobile_category_label()} value={categoryLabel[item.category]()} />
        </InfoList>
        {item.description ? (
          <View style={styles.section}>
            <Text variant="label">{m.mobile_product_description()}</Text>
            <Text tone="mutedForeground">{item.description}</Text>
          </View>
        ) : null}
      </ScrollView>
      <BottomBar>
        <Button
          label={m.mobile_request_this_product()}
          onPress={() => router.push({ pathname: '/requests/new', params: { productId: item.id } })}
        />
      </BottomBar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.xl },
  section: { gap: spacing.sm },
  pressed: { opacity: 0.85 },
});
