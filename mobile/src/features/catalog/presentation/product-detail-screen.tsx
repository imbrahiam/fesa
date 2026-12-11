import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { InfoList, InfoRow } from '@/components/ui/info-list';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { spacing, useTheme } from '@/core/theme';
import { useRequestDraft } from '@/features/requests/data/request-draft-provider';
import { RequestDraftButton } from '@/features/requests/presentation/request-draft-button';
import { formatCurrency } from '@/lib/format';
import { m } from '@/paraglide/messages';
import { catalogQueries } from '../data/catalog.queries';
import { availabilityLabel, availabilityTone, categoryLabel } from '../domain/product';
import { ProductImage } from './product-image';

export function ProductDetailScreen({ productId }: { readonly productId: number }) {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const product = useQuery(catalogQueries.product(productId, queryClient));
  const { draft, dispatch } = useRequestDraft();

  if (product.isPending) return <StateView kind="loading" />;
  if (product.isError) {
    return (
      <StateView
        kind="error"
        icon={{ ios: 'shippingbox', android: 'inventory_2' }}
        title={m.mobile_product_not_found_title()}
        description={m.mobile_product_not_found_description()}
        actionLabel={m.error_retry()}
        onAction={() => void product.refetch()}
      />
    );
  }

  const item = product.data;
  const inDraft = draft.lines.find((line) => line.product.id === item.id);
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          accessibilityRole="imagebutton"
          accessibilityLabel={m.mobile_photo_open()}
          disabled={!item.imageUrl}
          onPress={() =>
            router.push({ pathname: '/photo/[productId]', params: { productId: item.id } })
          }
          style={({ pressed }) => pressed && styles.pressed}
        >
          <ProductImage uri={item.imageUrl} aspectRatio={4 / 3} />
        </Pressable>
        <Text variant="headline" accessibilityRole="header">
          {item.name}
        </Text>
        <InfoList>
          <InfoRow
            label={m.catalog_reference_price()}
            value={formatCurrency(item.referencePrice)}
          />
          <InfoRow
            label={m.mobile_product_availability()}
            value={availabilityLabel[item.availability]()}
            tone={availabilityTone[item.availability] === 'warning' ? 'warning' : 'foreground'}
          />
          <InfoRow label={m.mobile_product_code()} value={item.sku} />
          <InfoRow label={m.mobile_category_label()} value={categoryLabel[item.category]()} />
        </InfoList>
        {item.description ? (
          <View style={styles.section}>
            <Text variant="label">{m.mobile_product_description()}</Text>
            <Text tone="mutedForeground">{item.description}</Text>
          </View>
        ) : null}
      </ScrollView>
      <BottomBar>
        {inDraft ? (
          <Text variant="caption" tone="mutedForeground" accessibilityLiveRegion="polite">
            {m.mobile_request_in_draft({ quantity: inDraft.quantity })}
          </Text>
        ) : null}
        <Button
          label={m.mobile_request_add_product()}
          variant={inDraft ? 'secondary' : 'primary'}
          onPress={() =>
            dispatch({
              kind: 'add',
              quantity: 1,
              product: {
                id: item.id,
                name: item.name,
                sku: item.sku,
                referencePrice: item.referencePrice,
                imageUrl: item.imageUrl,
              },
            })
          }
        />
        {inDraft ? <RequestDraftButton variant="primary" /> : null}
      </BottomBar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.xl },
  section: { gap: spacing.sm },
  pressed: { opacity: 0.85 },
});
