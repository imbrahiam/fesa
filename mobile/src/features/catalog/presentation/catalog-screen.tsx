import { useInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip } from '@/components/ui/chip';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SearchField } from '@/components/ui/search-field';
import { StateView } from '@/components/ui/state-view';
import { spacing, useTheme } from '@/core/theme';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { m } from '@/paraglide/messages';
import { catalogQueries } from '../data/catalog.queries';
import { type CategorySlug, categoryLabel, categorySlugs } from '../domain/product';
import { ProductRow, productThumb } from './product-row';

export function CatalogScreen() {
  const { colors } = useTheme();
  const [draft, setDraft] = useState('');
  const q = useDebouncedValue(draft.trim()) || undefined;
  const [category, setCategory] = useState<CategorySlug | undefined>();
  const catalog = useInfiniteQuery(catalogQueries.list({ q, category }));
  const products = catalog.data?.pages.flatMap((page) => page.items) ?? [];

  const header = (
    <View style={styles.header}>
      <ScreenHeader title={m.catalog_title()} subtitle={m.catalog_subtitle()} />
      <SearchField
        label={m.catalog_search_label()}
        clearLabel={m.mobile_search_clear()}
        placeholder={m.catalog_search_placeholder()}
        value={draft}
        onChangeText={setDraft}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityLabel={m.catalog_filter_label()}
        style={styles.chipsRail}
        contentContainerStyle={styles.chips}
      >
        <Chip
          label={m.catalog_filter_all()}
          selected={category === undefined}
          onPress={() => setCategory(undefined)}
        />
        {categorySlugs.map((slug) => (
          <Chip
            key={slug}
            label={categoryLabel[slug]()}
            selected={category === slug}
            onPress={() => setCategory(slug)}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={products}
        keyExtractor={(product) => String(product.id)}
        renderItem={({ item }) => <ProductRow product={item} />}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => (
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
        )}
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
                setCategory(undefined);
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
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { flexGrow: 1, paddingBottom: spacing.xl },
  header: { padding: spacing.lg, gap: spacing.md },
  // The rail runs to both screen edges so the last chip reads as scrollable, not cut.
  chipsRail: { marginHorizontal: -spacing.lg },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing.lg + productThumb + spacing.md,
  },
  footer: { padding: spacing.xl },
});
