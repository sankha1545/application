import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { authClient } from '@/lib/auth-client';

export function getApiBaseUrl() {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;

  if (envUrl) {
    return envUrl;
  }

  if (Platform.OS === 'web') {
    return '';
  }

  const hostUri =
    Constants.expoConfig?.hostUri ??
    Constants.expoGoConfig?.debuggerHost ??
    Constants.manifest2?.extra?.expoGo?.debuggerHost;

  const host = typeof hostUri === 'string' ? hostUri.split(':')[0] : 'localhost';

  return `http://${host}:8081`;
}

function getRequestHeaders(headers?: HeadersInit) {
  return {
    ...(Platform.OS !== 'web' && authClient.getCookie()
      ? {
          Cookie: authClient.getCookie(),
        }
      : {}),
    ...(headers ?? {}),
  };
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    credentials: Platform.OS === 'web' ? 'include' : 'omit',
    headers: {
      'Content-Type': 'application/json',
      ...getRequestHeaders(init?.headers),
    },
  });

  const payload = (await response.json().catch(() => ({}))) as T & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(payload.error ?? 'Request failed');
  }

  return payload;
}

export async function apiFetchFormData<T>(path: string, formData: FormData): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: 'POST',
    credentials: Platform.OS === 'web' ? 'include' : 'omit',
    headers: getRequestHeaders(),
    body: formData,
  });

  const payload = (await response.json().catch(() => ({}))) as T & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(payload.error ?? 'Request failed');
  }

  return payload;
}
