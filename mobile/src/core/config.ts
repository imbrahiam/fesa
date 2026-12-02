import Constants from 'expo-constants';
import { z } from 'zod';

/** The computer running `expo start`. On a phone, `localhost` is the phone, so dev URLs use this. */
const devHost = Constants.expoConfig?.hostUri?.split(':')[0];

const configuredApiUrl = z.url().optional().parse(process.env.EXPO_PUBLIC_API_URL);

/** The FESA server (`pnpm dev --host` in the repository root while developing). */
export const apiUrl = configuredApiUrl ?? `http://${devHost ?? 'localhost'}:3000`;

/** Rewrites a `localhost` address from the API (images in the local bucket) so a phone can reach it. */
export function reachableUrl(url: string): string {
  return devHost ? url.replace('//localhost:', `//${devHost}:`) : url;
}
