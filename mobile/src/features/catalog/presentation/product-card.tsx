import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';
import { radius, spacing, touchTarget, useTheme } from '@/core/theme';
import { useRequestDraft } from '@/features/requests/data/request-draft-provider';
import { REQUEST_QUANTITY_MAX, stepQuantity } from '@/features/requests/domain/request-draft';
import { formatCurrency } from '@/lib/format';
import { m } from '@/paraglide/messages';
import { availabilityLabel, availabilityTone, type ProductSummary } from '../domain/product';
import { ProductImage } from './product-image';

function QuickAdd({ product }: { readonly product: ProductSummary }) {
  const { colors } = useTheme();
  const { draft, dispatch } = useRequestDraft();
  const line = draft.lines.find(({ product: entry }) => entry.id === product.id);
  const add = () => dispatch({ kind: 'add', product, quantity: 1 });
  if (!line)
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={m.mobile_catalog_add_named({ name: product.name })}
        onPress={add}
        style={({ pressed }) => [
          styles.action,
          { backgroundColor: pressed ? colors.input : colors.secondary },
        ]}
      >
        <Icon name={{ ios: 'plus', android: 'add' }} size={18} />
        <Text variant="control">{m.mobile_catalog_add()}</Text>
      </Pressable>
    );
  const remove = Number(line.quantity) <= 1;
  return (
    <View style={[styles.action, styles.stepper, { backgroundColor: colors.secondary }]}>
      <IconButton
        icon={remove ? { ios: 'trash', android: 'delete' } : { ios: 'minus', android: 'remove' }}
        label={
          remove
            ? m.mobile_request_line_remove({ name: product.name })
            : m.mobile_quantity_decrease()
        }
        onPress={() =>
          dispatch(
            remove
              ? { kind: 'remove', productId: product.id }
              : {
                  kind: 'setQuantity',
                  productId: product.id,
                  quantity: stepQuantity(line.quantity, -1),
                },
          )
        }
      />
      <Text
        variant="figure"
        accessibilityLiveRegion="polite"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={styles.amount}
      >
        {line.quantity || '0'}
      </Text>
      <IconButton
        icon={{ ios: 'plus', android: 'add' }}
        label={m.mobile_quantity_increase()}
        disabled={Number(line.quantity) >= REQUEST_QUANTITY_MAX}
        onPress={add}
      />
    </View>
  );
}

export const ProductCard = memo(function ProductCard({
  product,
}: {
  readonly product: ProductSummary;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Pressable
        accessibilityRole="link"
        onPress={() =>
          router.push({ pathname: '/product/[productId]', params: { productId: product.id } })
        }
        style={({ pressed }) => [styles.info, pressed && { backgroundColor: colors.muted }]}
      >
        <ProductImage uri={product.imageUrl} aspectRatio={1.28} />
        <Text variant="caption" tone="mutedForeground">
          {product.sku}
        </Text>
        <Text variant="label" numberOfLines={2}>
          {product.name}
        </Text>
        {product.availability !== 'available' && (
          <Text
            variant="caption"
            tone={
              availabilityTone[product.availability] === 'warning' ? 'warning' : 'mutedForeground'
            }
          >
            {availabilityLabel[product.availability]()}
          </Text>
        )}
        <Text variant="figure" style={styles.price}>
          {formatCurrency(product.referencePrice)}
        </Text>
      </Pressable>
      <QuickAdd product={product} />
    </View>
  );
});
const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.xxl,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  info: { flex: 1, paddingHorizontal: spacing.xs, gap: spacing.xs, borderRadius: radius.xl },
  price: { fontWeight: '600', fontSize: 17, marginTop: 'auto', paddingTop: spacing.sm },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: touchTarget,
    gap: spacing.xs,
    borderRadius: radius.xl,
  },
  stepper: { justifyContent: 'space-between', gap: 0 },
  amount: { flex: 1, textAlign: 'center' },
});
