import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing, useTheme } from '@/core/theme';
import { explainAfterSubmission } from '@/features/notifications/presentation/alerts';
import { m } from '@/paraglide/messages';
import { useRequestDraft } from '../data/request-draft-provider';
import { createRequest } from '../data/requests.api';
import {
  parseRequestDraft,
  REQUEST_COMMENT_MAX,
  type RequestType,
  requestTypes,
} from '../domain/request-draft';
import { ProductCount } from './product-count';
import { RequestLine } from './request-line';

const typeOptions = requestTypes.map((value: RequestType) => ({
  value,
  label: (value === 'quote' ? m.request_type_quote : m.request_type_order)(),
}));

export function NewRequestScreen() {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const { draft, dispatch } = useRequestDraft();
  const [showErrors, setShowErrors] = useState(false);
  const validation = showErrors ? parseRequestDraft(draft) : null;
  const problems = validation?.ok === false ? validation : null;
  const submit = useMutation({
    mutationFn: createRequest,
    onSuccess: async (created) => {
      explainAfterSubmission();
      dispatch({ kind: 'clear' });
      await queryClient.invalidateQueries({ queryKey: ['requests'] });
      router.replace({
        pathname: '/requests/created',
        params: { id: created.id, reference: created.reference, createdAt: created.createdAt },
      });
    },
  });

  if (draft.lines.length === 0) {
    return (
      <StateView
        kind="empty"
        icon={{ ios: 'cart', android: 'shopping_cart' }}
        title={m.mobile_request_empty_title()}
        description={m.mobile_request_empty_description()}
        actionLabel={m.mobile_requests_browse()}
        onAction={() => router.dismissTo('/')}
      />
    );
  }

  function send() {
    const result = parseRequestDraft(draft);
    if (!result.ok) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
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
          <SegmentedControl
            label={m.mobile_request_type_label()}
            options={typeOptions}
            value={draft.type}
            onChange={(type) => dispatch({ kind: 'setType', type })}
          />
        </View>

        <View style={styles.group}>
          <ProductCount count={draft.lines.length} header />
          <View style={styles.lines}>
            {draft.lines.map((line) => (
              <RequestLine
                key={line.product.id}
                line={line}
                invalid={problems?.quantities.has(line.product.id) ?? false}
                onQuantity={(quantity) =>
                  dispatch({ kind: 'setQuantity', productId: line.product.id, quantity })
                }
                onRemove={() => dispatch({ kind: 'remove', productId: line.product.id })}
              />
            ))}
          </View>
          <Button
            label={m.mobile_request_add_more()}
            variant="secondary"
            onPress={() => router.dismissTo('/')}
          />
        </View>

        <TextField
          label={m.mobile_request_comment()}
          value={draft.comment}
          onChangeText={(comment) => dispatch({ kind: 'setComment', comment })}
          hint={m.mobile_request_comment_hint({ max: REQUEST_COMMENT_MAX })}
          error={
            problems?.comment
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
  group: { gap: spacing.md },
  lines: { gap: spacing.xl },
});
