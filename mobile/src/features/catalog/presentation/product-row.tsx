import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { spacing, useTheme } from '@/core/theme';
import { formatCurrency } from '@/lib/format';
import {
  availabilityLabel,
  availabilityTone,
  categoryLabel,
  type ProductSummary,
} from '../domain/product';
import { ProductImage } from './product-image';

export const productThumb = 64;

const availabilityInk = { warning: 'warning', neutral: 'mutedForeground' } as const;

/**
 * Name leads, the price people compare sits top-right, supporting facts go small below on one
 * line, so every row keeps the same rhythm. Only a state that needs attention takes colour;
 * "available" is the quiet default and is not written.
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
      <ProductImage uri={product.imageUrl} size={productThumb} />
      <View style={styles.body}>
        <View style={styles.line}>
          <Text variant="label" numberOfLines={2} style={styles.name}>
            {product.name}
          </Text>
          <Text variant="figure">{formatCurrency(product.referencePrice)}</Text>
        </View>
        <Text variant="caption" tone="mutedForeground" numberOfLines={1}>
          {product.sku} · {categoryLabel[product.category]()}
          {product.availability === 'available' ? null : (
            <Text variant="caption" tone={availabilityInk[availabilityTone[product.availability]]}>
              {' · '}
              {availabilityLabel[product.availability]()}
            </Text>
          )}
        </Text>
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
    paddingVertical: spacing.md,
  },
  body: { flex: 1, gap: 2 },
  line: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  name: { flex: 1 },
});
