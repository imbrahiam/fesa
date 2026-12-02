import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { StatusBadge } from '@/components/ui/status-badge';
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

export const productThumb = 72;

/**
 * Name leads, the price people compare sits top-right, supporting facts go small below. Only a
 * state that needs attention shows a badge; "available" is the quiet default.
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
        <Text variant="caption" tone="mutedForeground">
          {product.sku} · {categoryLabel[product.category]()}
        </Text>
        {product.availability === 'available' ? null : (
          <View style={styles.badge}>
            <StatusBadge
              label={availabilityLabel[product.availability]()}
              tone={availabilityTone[product.availability]}
            />
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  body: { flex: 1, gap: 3, paddingTop: 2 },
  line: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  name: { flex: 1 },
  badge: { marginTop: spacing.xs },
});
