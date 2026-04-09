import { createAuthClient } from 'better-auth/react';
import { emailOTPClient } from 'better-auth/client/plugins';
import { expoClient } from '@better-auth/expo/client';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

function getAuthBaseUrl() {
  const envUrl = process.env.EXPO_PUBLIC_BETTER_AUTH_URL;

  if (envUrl) {
    return envUrl;
  }

  if (Platform.OS === 'web') {
    return '/api/auth';
  }

  const hostUri =
    Constants.expoConfig?.hostUri ??
    Constants.expoGoConfig?.debuggerHost ??
    Constants.manifest2?.extra?.expoGo?.debuggerHost;

  const host = typeof hostUri === 'string' ? hostUri.split(':')[0] : 'localhost';

  return `http://${host}:8081/api/auth`;
}

export const authClient = createAuthClient({
  baseURL: getAuthBaseUrl(),
  plugins: [
    emailOTPClient(),
    expoClient({
      scheme: 'myapp',
      storagePrefix: 'myapp',
      storage: SecureStore,
      cookiePrefix: 'better-auth',
    }),
  ],
});
