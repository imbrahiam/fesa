import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { IconTile } from '@/components/ui/icon-tile';
import { InfoList, InfoRow } from '@/components/ui/info-list';
import { Text } from '@/components/ui/text';
import { spacing, useTheme } from '@/core/theme';
import { formatDateTime } from '@/lib/format';
import { m } from '@/paraglide/messages';

type Props = { readonly reference: string; readonly createdAt: string };

/** The receipt: the reference the customer quotes to FESA, when it was sent and where it stands. */
export function RequestCreatedScreen({ reference, createdAt }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <IconTile name={{ ios: 'checkmark', android: 'check' }} tone="success" size="lg" />
        <Text variant="heading" accessibilityRole="header" style={styles.center}>
          {m.mobile_request_created_title()}
        </Text>
        <Text variant="title" selectable style={[styles.center, styles.reference]}>
          {reference}
        </Text>
        <View style={styles.facts}>
          <InfoList>
            <InfoRow label={m.mobile_request_created_date()} value={formatDateTime(createdAt)} />
            <InfoRow label={m.mobile_request_status_label()} value={m.request_status_pending()} />
          </InfoList>
        </View>
      </View>
      <BottomBar>
        <Button label={m.mobile_request_view_all()} onPress={() => router.dismissTo('/requests')} />
        <Button
          label={m.mobile_request_keep_browsing()}
          variant="ghost"
          onPress={() => router.dismissTo('/')}
        />
      </BottomBar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  center: { textAlign: 'center' },
  reference: { fontVariant: ['tabular-nums'] },
  facts: { alignSelf: 'stretch', marginTop: spacing.lg },
});
