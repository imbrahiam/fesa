import { useInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { StateView } from '@/components/ui/state-view';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { spacing, useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';
import { catalogQueries } from '../data/catalog.queries';
import { type CategorySlug, categoryLabel, categorySlugs } from '../domain/product';
import { ProductRow } from './product-row';

export function CatalogScreen() {
  const { colors } = useTheme();
  const [draft, setDraft] = useState('');
  const [q, setQ] = useState<string | undefined>();
  const [category, setCategory] = useState<CategorySlug | undefined>();
  const catalog = useInfiniteQuery(catalogQueries.list({ q, category }));
  const products = catalog.data?.pages.flatMap((page) => page.items) ?? [];

  const header = (
    <View style={styles.header}>
      <Text variant="title" accessibilityRole="header">
        {m.catalog_title()}
      </Text>
      <Text tone="mutedForeground">{m.catalog_subtitle()}</Text>
      <TextField
        label={m.catalog_search_label()}
        placeholder={m.catalog_search_placeholder()}
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={() => setQ(draft.trim() || undefined)}
        returnKeyType="search"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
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
              title={m.error_title()}
              description={m.error_description()}
              actionLabel={m.error_retry()}
              onAction={() => void catalog.refetch()}
            />
          ) : (
            <StateView
              kind="empty"
              title={m.catalog_empty_title()}
              description={m.catalog_empty_description()}
              actionLabel={m.catalog_empty_reset()}
              onAction={() => {
                setDraft('');
                setQ(undefined);
                setCategory(undefined);
              }}
            />
          )
        }
        ListFooterComponent={
          catalog.hasNextPage ? (
            <View style={styles.footer}>
              <Button
                label={m.mobile_load_more()}
                variant="secondary"
                pending={catalog.isFetchingNextPage}
                onPress={() => void catalog.fetchNextPage()}
              />
            </View>
          ) : undefined
        }
        refreshing={catalog.isRefetching && !catalog.isFetchingNextPage}
        onRefresh={() => void catalog.refetch()}
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="automatic"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { padding: spacing.lg, gap: spacing.md },
  chips: { gap: spacing.sm },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
  footer: { padding: spacing.lg },
});
