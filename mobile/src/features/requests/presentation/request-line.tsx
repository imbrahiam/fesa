import { StyleSheet, View } from 'react-native';
import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';
import { spacing } from '@/core/theme';
import { ProductImage } from '@/features/catalog/presentation/product-image';
import { formatCurrency } from '@/lib/format';
import { m } from '@/paraglide/messages';
import type { DraftLine } from '../domain/request-draft';
import { QuantityField } from './quantity-field';

type Props = {
  readonly line: DraftLine;
  readonly invalid: boolean;
  readonly onQuantity: (quantity: string) => void;
  readonly onRemove: () => void;
};

/** One product of the request: what it is and its price on top, how many below. */
export function RequestLine({ line, invalid, onQuantity, onRemove }: Props) {
  const { product } = line;
  return (
    <View style={styles.line}>
      <View style={styles.top}>
        <ProductImage uri={product.imageUrl} size={56} />
        <View style={styles.text}>
          <Text variant="label" numberOfLines={2}>
            {product.name}
          </Text>
          <Text variant="caption" tone="mutedForeground">
            {product.sku}
          </Text>
        </View>
        <View style={styles.side}>
          <Text variant="figure">{formatCurrency(product.referencePrice)}</Text>
          <IconButton
            icon={{ ios: 'trash', android: 'delete' }}
            label={m.mobile_request_line_remove({ name: product.name })}
            onPress={onRemove}
          />
        </View>
      </View>
      <QuantityField
        value={line.quantity}
        onChange={onQuantity}
        label={m.mobile_request_line_quantity({ name: product.name })}
        hideLabel
        error={invalid ? m.mobile_request_quantity_error() : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  line: { gap: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  text: { flex: 1, gap: spacing.xs, paddingTop: spacing.xs },
  side: { alignItems: 'flex-end' },
});
