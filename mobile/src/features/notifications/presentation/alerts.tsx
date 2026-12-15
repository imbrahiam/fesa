import { router } from 'expo-router';
import { useEffect } from 'react';
import { Alert } from 'react-native';
import { m } from '@/paraglide/messages';
import { subscribe, supported } from '../data/registration';
import { notificationData, shouldExplain } from '../domain/permission';

let asked = false;
export function explainAfterSubmission() {
  if (!shouldExplain(true, asked, supported)) return;
  asked = true;
  Alert.alert(m.mobile_alert_title(), m.mobile_alert_body(), [
    { text: m.mobile_alert_skip(), style: 'cancel' },
    {
      text: m.mobile_alert_accept(),
      onPress: () => {
        void subscribe(true).catch(() => Alert.alert(m.mobile_alert_failed()));
      },
    },
  ]);
}

export function AlertNavigation() {
  useEffect(() => {
    if (!supported) return;
    let disposed = false;
    let listener: { remove: () => void } | undefined;
    void import('expo-notifications')
      .then((notifications) => {
        if (disposed) return;
        const open = (response: import('expo-notifications').NotificationResponse) => {
          const parsed = notificationData.safeParse(response.notification.request.content.data);
          notifications.clearLastNotificationResponse();
          if (parsed.success)
            router.push({ pathname: '/requests/[requestId]', params: parsed.data });
        };
        listener = notifications.addNotificationResponseReceivedListener(open);
        const initial = notifications.getLastNotificationResponse();
        if (initial) open(initial);
        void subscribe(false)
          .then((granted) => {
            if (granted && !disposed) asked = true;
          })
          .catch(() => undefined);
      })
      .catch(() => undefined);
    return () => {
      disposed = true;
      asked = false;
      listener?.remove();
    };
  }, []);
  return null;
}
