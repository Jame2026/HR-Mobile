import { Platform } from 'react-native';

const DEV_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
const DEV_API_BASE_URL = `http://${DEV_HOST}:4000/api/v1`;
const RELEASE_API_BASE_URL = 'https://replace-me.invalid/api/v1';

export const API_BASE_URL: string = __DEV__
  ? DEV_API_BASE_URL
  : RELEASE_API_BASE_URL;

export function assertValidApiBaseUrl(url: string, isDev: boolean): string {
  const trimmed = url.trim().replace(/\/+$/, '');
  if (!trimmed) {
    throw new Error('API base URL is not configured.');
  }

  if (!isDev) {
    if (trimmed.includes('replace-me.invalid')) {
      throw new Error('Release API base URL must be configured before launch.');
    }
    if (!trimmed.startsWith('https://')) {
      throw new Error('Release API base URL must use HTTPS.');
    }
  }

  return trimmed;
}
