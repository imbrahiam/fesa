import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { spacing, useTheme } from '@/core/theme';
import { formatCurrency } from '@/lib/format';
import { availabilityLabel, availabilityTone, type ProductSummary } from '../domain/product';
import { ProductImage } from './product-image';

const thumb = 64;
const availabilityInk = { warning: 'warning', neutral: 'mutedForeground' } as const;

/**
 * Two columns that share the row's top and bottom edges: what it is on the left (name, code), what
 * it costs on the right (price, and availability only when it needs attention).
 */
export function ProductRow({ product }: { readonly product: ProductSummary }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() =>
        router.push({ pathname: '/product/[productId]', params: { productId: product.id } })
      }
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.muted }]}
    >
      <ProductImage uri={product.imageUrl} size={thumb} />
      {/* One text block centred on the photo; inside it, both columns start on the same line. */}
      <View style={styles.text}>
        <View style={styles.main}>
          <Text variant="label" numberOfLines={2}>
            {product.name}
          </Text>
          <Text variant="caption" tone="mutedForeground">
            {product.sku}
          </Text>
        </View>
        <View style={styles.side}>
          <Text variant="figure">{formatCurrency(product.referencePrice)}</Text>
          {product.availability === 'available' ? null : (
            <Text variant="caption" tone={availabilityInk[availabilityTone[product.availability]]}>
              {availabilityLabel[product.availability]()}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  text: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  main: { flex: 1, gap: spacing.xs },
  side: { alignItems: 'flex-end', gap: spacing.xs },
});
