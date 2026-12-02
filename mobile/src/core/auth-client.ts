import { expoClient } from '@better-auth/expo/client';
import { inferAdditionalFields } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import * as SecureStore from 'expo-secure-store';
import { apiUrl } from './config';

/** Better Auth on the FESA server. The session cookie lives in the device's secure storage. */
export const authClient = createAuthClient({
  baseURL: apiUrl,
  plugins: [
    expoClient({ scheme: 'fesa', storagePrefix: 'fesa', storage: SecureStore }),
    inferAdditionalFields({ user: { role: { type: 'string', input: false } } }),
  ],
});
