import { StyleSheet, View } from 'react-native';
import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';
import { spacing, touchTarget } from '@/core/theme';
import { ProductImage } from '@/features/catalog/presentation/product-image';
import { formatCurrency } from '@/lib/format';
import { m } from '@/paraglide/messages';
import { type DraftLine, REQUEST_QUANTITY_MAX } from '../domain/request-draft';
import { QuantityField } from './quantity-field';

type Props = {
  readonly line: DraftLine;
  readonly invalid: boolean;
  readonly onQuantity: (quantity: string) => void;
  readonly onRemove: () => void;
};

export function RequestLine({ line, invalid, onQuantity, onRemove }: Props) {
  const { product } = line;
  return (
    <View style={styles.line}>
      <View style={styles.top}>
        <ProductImage uri={product.imageUrl} size={touchTarget} />
        <View style={styles.text}>
          <Text variant="label" numberOfLines={2}>
            {product.name}
          </Text>
          <Text variant="caption" tone="mutedForeground">
            {product.sku}
          </Text>
        </View>

        <IconButton
          icon={{ ios: 'trash', android: 'delete' }}
          label={m.mobile_request_line_remove({ name: product.name })}
          onPress={onRemove}
        />
      </View>
      <View style={styles.controls}>
        <Text variant="figure" style={styles.price}>
          {formatCurrency(product.referencePrice)}
        </Text>
        <View style={styles.quantity}>
          <QuantityField
            value={line.quantity}
            onChange={onQuantity}
            label={m.mobile_request_line_quantity({ name: product.name })}
            invalid={invalid}
          />
        </View>
      </View>
      {invalid && (
        <Text accessibilityRole="alert" variant="caption" tone="destructive">
          {m.mobile_request_quantity_error({ max: REQUEST_QUANTITY_MAX })}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { gap: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  text: { flex: 1, gap: spacing.xs },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  quantity: { width: touchTarget * 3 + spacing.xl, maxWidth: '100%' },
  price: { fontWeight: '600', flexShrink: 1 },
});
