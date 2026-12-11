import { useInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FilterMenu } from '@/components/ui/filter-menu';
import { ScreenTitle } from '@/components/ui/screen-title';
import { SearchField } from '@/components/ui/search-field';
import { StateView } from '@/components/ui/state-view';
import { spacing, useTheme } from '@/core/theme';
import { RequestDraftButton } from '@/features/requests/presentation/request-draft-button';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { m } from '@/paraglide/messages';
import { catalogQueries } from '../data/catalog.queries';
import { type CategorySlug, categoryLabel, categorySlugs } from '../domain/product';
import { ProductRow } from './product-row';

type CategoryChoice = CategorySlug | 'all';

const categoryOptions: readonly { value: CategoryChoice; label: string }[] = [
  { value: 'all', label: m.catalog_filter_all() },
  ...categorySlugs.map((slug) => ({ value: slug, label: categoryLabel[slug]() })),
];

export function CatalogScreen() {
  const { colors } = useTheme();
  const [draft, setDraft] = useState('');
  const q = useDebouncedValue(draft.trim()) || undefined;
  const [choice, setChoice] = useState<CategoryChoice>('all');
  const category = choice === 'all' ? undefined : choice;
  const catalog = useInfiniteQuery(catalogQueries.list({ q, category }));
  const products = catalog.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenTitle title={m.catalog_title()} />
      <FlatList
        data={products}
        keyExtractor={(product) => String(product.id)}
        renderItem={({ item }) => <ProductRow product={item} />}
        ListHeaderComponent={
          <View style={styles.filters}>
            <View style={styles.search}>
              <SearchField
                label={m.catalog_search_label()}
                clearLabel={m.mobile_search_clear()}
                placeholder={m.catalog_search_placeholder()}
                value={draft}
                onChangeText={setDraft}
              />
            </View>
            <FilterMenu
              label={m.mobile_category_label()}
              options={categoryOptions}
              value={choice}
              resetValue="all"
              onChange={setChoice}
            />
          </View>
        }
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
          ) : undefined
        }
        onEndReached={() => {
          if (catalog.hasNextPage && !catalog.isFetchingNextPage) void catalog.fetchNextPage();
        }}
        onEndReachedThreshold={0.6}
        refreshing={catalog.isRefetching && !catalog.isFetchingNextPage}
        onRefresh={() => void catalog.refetch()}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
      />
      <View style={styles.draft}>
        <RequestDraftButton variant="primary" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { flexGrow: 1, paddingBottom: spacing.xl },
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
  },
  search: { flex: 1 },
  footer: { padding: spacing.xl },
  draft: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
});
