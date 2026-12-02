import { NativeTabs } from 'expo-router/native-tabs';
import { useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';

/** Three places: what FESA sells, what I asked for, who I am. */
export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <NativeTabs
      tintColor={colors.foreground}
      iconColor={colors.mutedForeground}
      backgroundColor={colors.surface}
      indicatorColor={colors.input}
      rippleColor={colors.border}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{m.nav_catalog()}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'square.grid.2x2', selected: 'square.grid.2x2.fill' }}
          md="grid_view"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="requests">
        <NativeTabs.Trigger.Label>{m.dashboard_nav_requests()}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'doc.text', selected: 'doc.text.fill' }}
          md="description"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="account">
        <NativeTabs.Trigger.Label>{m.mobile_tab_account()}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }}
          md="account_circle"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
