import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Icon, type IconName } from '@/components/ui/icon';
import { ScreenTitle } from '@/components/ui/screen-title';
import { SearchField } from '@/components/ui/search-field';
import { StateView } from '@/components/ui/state-view';
import { ListFade, useTabClearance } from '@/components/ui/tab-list';
import { Text } from '@/components/ui/text';
import { radius, spacing, touchTarget, useTheme } from '@/core/theme';
import { useRequestDraft } from '@/features/requests/data/request-draft-provider';
import { RequestDraftButton } from '@/features/requests/presentation/request-draft-button';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { m } from '@/paraglide/messages';
import { catalogQueries } from '../data/catalog.queries';
import { type CategorySlug, categoryLabel, categorySlugs } from '../domain/product';
import { catalogColumns } from './catalog-columns';
import { ProductCard } from './product-card';

type CategoryChoice = CategorySlug | 'all';

const categoryOptions: readonly { value: CategoryChoice; label: string }[] = [
  { value: 'all', label: m.catalog_filter_all() },
  ...categorySlugs.map((slug) => ({ value: slug, label: categoryLabel[slug]() })),
];

const symbols: Record<CategoryChoice, IconName> = {
  all: { ios: 'square.grid.2x2', android: 'grid_view' },
  hardware: { ios: 'hammer', android: 'handyman' },
  construction: { ios: 'building.2', android: 'construction' },
  plumbing: { ios: 'drop', android: 'water_drop' },
  electrical: { ios: 'bolt', android: 'bolt' },
};

export function CatalogScreen() {
  const { colors } = useTheme();
  const [draft, setDraft] = useState('');
  const q = useDebouncedValue(draft.trim()) || undefined;
  const [choice, setChoice] = useState<CategoryChoice>('all');
  const category = choice === 'all' ? undefined : choice;
  const catalog = useInfiniteQuery(catalogQueries.list({ q, category }));
  const products = useMemo(
    () => catalog.data?.pages.flatMap((page) => page.items) ?? [],
    [catalog.data],
  );
  const { draft: request } = useRequestDraft();
  const { width, fontScale } = useWindowDimensions();
  const columns = catalogColumns(width - 2 * spacing.md, fontScale);
  const clearance = useTabClearance();
  const hasDraft = request.lines.length > 0;
  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenTitle title={m.catalog_title()} />
      <View style={styles.search}>
        <SearchField
          label={m.catalog_search_label()}
          clearLabel={m.mobile_search_clear()}
          placeholder={m.catalog_search_placeholder()}
          value={draft}
          onChangeText={setDraft}
        />
      </View>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.categories}
        >
          {categoryOptions.map(({ value, label }) => {
            const selected = choice === value;
            const tone = selected ? 'selectedForeground' : 'foreground';
            return (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{ selected }}
                onPress={() => setChoice(value)}
                style={({ pressed }) => [
                  styles.category,
                  {
                    backgroundColor: selected
                      ? colors.selected
                      : pressed
                        ? colors.input
                        : colors.muted,
                  },
                ]}
              >
                <Icon name={symbols[value]} tone={tone} size={18} />
                <Text variant="control" tone={tone}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <View style={styles.screen}>
        <FlatList
          key={JSON.stringify([columns, category, q])}
          numColumns={columns}
          data={products}
          keyExtractor={(product) => String(product.id)}
          renderItem={({ item }) => (
            <View style={{ width: `${100 / columns}%`, padding: spacing.xs }}>
              <ProductCard product={item} />
            </View>
          )}
          contentInsetAdjustmentBehavior="never"
          ListEmptyComponent={
            catalog.isPending ? (
              <StateView kind="loading" />
            ) : catalog.isError ? (
              <StateView
                kind="error"
                icon={{ ios: 'wifi.exclamationmark', android: 'wifi_off' }}
                title={m.error_title()}
                description={m.error_description()}
                actionLabel={m.error_retry()}
                onAction={() => void catalog.refetch()}
              />
            ) : (
              <StateView
                kind="empty"
                icon={{ ios: 'magnifyingglass', android: 'search_off' }}
                title={m.catalog_empty_title()}
                description={m.catalog_empty_description()}
                actionLabel={m.catalog_empty_reset()}
                onAction={() => {
                  setDraft('');
                  setChoice('all');
                }}
              />
            )
          }
          ListFooterComponent={
            catalog.isFetchingNextPage ? (
              <ActivityIndicator color={colors.mutedForeground} style={styles.footer} />
            ) : catalog.isError && products.length > 0 ? (
              <View style={styles.footer}>
                <Text>
                  {catalog.isFetchNextPageError
                    ? m.mobile_catalog_page_error()
                    : m.mobile_requests_refresh_error()}
                </Text>
                <Button
                  variant="secondary"
                  label={m.error_retry()}
                  onPress={() =>
                    void (catalog.isFetchNextPageError
                      ? catalog.fetchNextPage()
                      : catalog.refetch())
                  }
                />
              </View>
            ) : undefined
          }
          onEndReached={() => {
            if (catalog.hasNextPage && !catalog.isFetching && !catalog.isError)
              void catalog.fetchNextPage({ cancelRefetch: false });
          }}
          onEndReachedThreshold={0.6}
          refreshing={catalog.isRefetching && !catalog.isFetchingNextPage}
          onRefresh={() => {
            if (!catalog.isFetching) void catalog.refetch();
          }}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.list,
            { paddingBottom: hasDraft ? spacing.lg : clearance + spacing.lg },
          ]}
        />
        <ListFade />
      </View>
      {hasDraft && (
        <View style={[styles.draft, { paddingBottom: clearance }]}>
          <RequestDraftButton variant="primary" />
        </View>
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { flexGrow: 1, paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  search: { paddingHorizontal: spacing.lg },
  categories: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  category: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    minHeight: touchTarget,
    borderRadius: radius.full,
  },
  footer: { padding: spacing.xl, gap: spacing.sm, alignItems: 'center' },
  draft: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
});
