import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { radius, spacing, useTheme } from '@/core/theme';
import { formatCurrency } from '@/lib/format';
import {
  availabilityLabel,
  availabilityTone,
  categoryLabel,
  type ProductSummary,
} from '../domain/product';

/** Name leads, the price people compare sits top-right, supporting facts go small below. */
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
      <View style={[styles.thumb, { backgroundColor: colors.muted }]}>
        {product.imageUrl ? (
          <Image source={product.imageUrl} style={styles.thumb} contentFit="contain" />
        ) : null}
      </View>
      <View style={styles.body}>
        <View style={styles.line}>
          <Text variant="label" numberOfLines={2} style={styles.name}>
            {product.name}
          </Text>
          <Text variant="label" style={styles.price}>
            {formatCurrency(product.referencePrice)}
          </Text>
        </View>
        <Text variant="caption" tone="mutedForeground">
          {product.sku} · {categoryLabel[product.category]()}
        </Text>
        <Text variant="caption" tone={availabilityTone[product.availability]}>
          {availabilityLabel[product.availability]()}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md, padding: spacing.lg },
  thumb: { width: 64, height: 64, borderRadius: radius.md },
  body: { flex: 1, gap: 2 },
  line: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  name: { flex: 1 },
  price: { fontVariant: ['tabular-nums'] },
});
