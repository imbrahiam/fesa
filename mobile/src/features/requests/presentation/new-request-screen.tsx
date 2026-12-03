import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { radius, spacing, useTheme } from '@/core/theme';
import { catalogQueries } from '@/features/catalog/data/catalog.queries';
import { ProductImage } from '@/features/catalog/presentation/product-image';
import { formatCurrency } from '@/lib/format';
import { m } from '@/paraglide/messages';
import { createRequest } from '../data/requests.api';
import {
  parseRequestForm,
  REQUEST_COMMENT_MAX,
  type RequestFormField,
  type RequestType,
  requestTypes,
} from '../domain/request-form';
import { QuantityField } from './quantity-field';

const typeOptions = requestTypes.map((value: RequestType) => ({
  value,
  label: (value === 'quote' ? m.request_type_quote : m.request_type_order)(),
}));

export function NewRequestScreen({ productId }: { readonly productId: number | undefined }) {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const product = useQuery({
    ...catalogQueries.product(productId ?? 0, queryClient),
    enabled: productId !== undefined,
  });
  const [type, setType] = useState<RequestType>('quote');
  const [quantity, setQuantity] = useState('1');
  const [comment, setComment] = useState('');
  const [invalid, setInvalid] = useState<ReadonlySet<RequestFormField>>(new Set());
  const submit = useMutation({ mutationFn: createRequest });

  if (submit.isSuccess) {
    return (
      <StateView
        kind="empty"
        tone="success"
        icon={{ ios: 'checkmark', android: 'check' }}
        title={m.mobile_request_created_title()}
        description={m.mobile_request_created_description({ reference: submit.data.reference })}
        actionLabel={m.mobile_request_view_all()}
        onAction={() => router.dismissTo('/requests')}
      />
    );
  }

  function send() {
    const result = parseRequestForm({ type, productId, quantity, comment });
    if (!result.ok) {
      setInvalid(result.fields);
      return;
    }
    setInvalid(new Set());
    submit.mutate(result.input);
  }

  const item = product.data;
  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.group}>
          <Text variant="label">{m.mobile_request_product()}</Text>
          <View style={[styles.product, { backgroundColor: colors.muted }]}>
            {item ? (
              <>
                <ProductImage uri={item.imageUrl} size={48} />
                <View style={styles.productText}>
                  <Text variant="label" numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text variant="caption" tone="mutedForeground">
                    {item.sku}
                  </Text>
                </View>
                <Text variant="figure">{formatCurrency(item.referencePrice)}</Text>
              </>
            ) : (
              <Text tone={invalid.has('product') ? 'destructive' : 'mutedForeground'}>
                {m.mobile_request_no_product()}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.group}>
          <Text variant="label">{m.mobile_request_type_label()}</Text>
          <SegmentedControl
            label={m.mobile_request_type_label()}
            options={typeOptions}
            value={type}
            onChange={setType}
          />
        </View>

        <QuantityField
          value={quantity}
          onChange={setQuantity}
          error={invalid.has('quantity') ? m.mobile_request_quantity_error() : undefined}
        />
        <TextField
          label={m.mobile_request_comment()}
          value={comment}
          onChangeText={setComment}
          hint={m.mobile_request_comment_hint({ max: REQUEST_COMMENT_MAX })}
          error={
            invalid.has('comment')
              ? m.mobile_request_comment_hint({ max: REQUEST_COMMENT_MAX })
              : undefined
          }
          maxLength={REQUEST_COMMENT_MAX + 1}
          multiline
        />
      </ScrollView>
      <BottomBar>
        {submit.isError ? (
          <Text variant="caption" tone="destructive" accessibilityRole="alert">
            {m.mobile_request_error()}
          </Text>
        ) : null}
        <Button label={m.mobile_request_submit()} pending={submit.isPending} onPress={send} />
      </BottomBar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.xl },
  product: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    paddingRight: spacing.lg,
    borderRadius: radius.xl,
  },
  productText: { flex: 1, gap: 2 },
  group: { gap: spacing.sm },
});
