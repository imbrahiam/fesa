import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing, useTheme } from '@/core/theme';
import { catalogQueries } from '@/features/catalog/data/catalog.queries';
import { m } from '@/paraglide/messages';
import { createRequest } from '../data/requests.api';
import {
  parseRequestForm,
  REQUEST_COMMENT_MAX,
  type RequestFormField,
  type RequestType,
  requestTypes,
} from '../domain/request-form';

const typeLabel: Record<RequestType, () => string> = {
  quote: m.request_type_quote,
  order: m.request_type_order,
};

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

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.group}>
          <Text variant="label">{m.mobile_request_type_label()}</Text>
          <View style={styles.row} accessibilityRole="radiogroup">
            {requestTypes.map((value) => (
              <Chip
                key={value}
                label={typeLabel[value]()}
                selected={type === value}
                onPress={() => setType(value)}
              />
            ))}
          </View>
        </View>

        <View style={styles.group}>
          <Text variant="label">{m.mobile_request_product()}</Text>
          <Text tone={invalid.has('product') ? 'destructive' : 'foreground'}>
            {product.data?.name ?? m.mobile_request_no_product()}
          </Text>
        </View>

        <TextField
          label={m.mobile_request_quantity()}
          value={quantity}
          onChangeText={setQuantity}
          error={invalid.has('quantity') ? m.mobile_request_quantity_error() : undefined}
          keyboardType="number-pad"
          returnKeyType="next"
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

        {submit.isError ? (
          <Text tone="destructive" accessibilityRole="alert">
            {m.mobile_request_error()}
          </Text>
        ) : null}
        <Button label={m.mobile_request_submit()} pending={submit.isPending} onPress={send} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.xl },
  group: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
});
