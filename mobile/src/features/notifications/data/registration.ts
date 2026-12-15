import Constants from 'expo-constants';
import { isDevice } from 'expo-device';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { z } from 'zod';
import { apiDelete, apiPost } from '@/core/http';
import { m } from '@/paraglide/messages';

const key = 'fesa.notification.token';
const projectId = Constants.easConfig?.projectId ?? process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
export const supported =
  isDevice &&
  Platform.OS !== 'web' &&
  Constants.executionEnvironment !== 'storeClient' &&
  Boolean(projectId);
export async function subscribe(ask: boolean) {
  if (!supported) return false;
  const notifications = await import('expo-notifications');
  if (Platform.OS === 'android')
    await notifications.setNotificationChannelAsync('default', {
      name: m.mobile_alert_channel(),
      importance: notifications.AndroidImportance.DEFAULT,
    });
  const permission = await notifications.getPermissionsAsync();
  if (!permission.granted) {
    if (!ask || !permission.canAskAgain) return false;
    if (!(await notifications.requestPermissionsAsync()).granted) return false;
  }
  const { data: token } = await notifications.getExpoPushTokenAsync({ projectId });
  await SecureStore.setItemAsync(key, token);
  await apiPost('/api/v1/push-tokens', z.undefined(), { token, platform: Platform.OS });
  return true;
}
export async function unsubscribe() {
  if (Platform.OS === 'web') return;
  const token = await SecureStore.getItemAsync(key);
  if (!token) return;
  await apiDelete('/api/v1/push-tokens', { token });
  await SecureStore.deleteItemAsync(key);
}
