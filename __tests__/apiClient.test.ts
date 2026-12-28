import { assertValidApiBaseUrl } from '../src/config/api';
import {
  ApiError,
  apiRequest,
  clearSessionTokens,
  setOnUnauthorized,
  setSessionTokens,
} from '../src/services/apiClient';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  globalThis.fetch = mockFetch as unknown as typeof fetch;
  clearSessionTokens();
  setOnUnauthorized(null);
});

describe('api config', () => {
  test('rejects placeholder and http URLs in release mode', () => {
    expect(() =>
      assertValidApiBaseUrl('https://replace-me.invalid/api/v1', false),
    ).toThrow(/Release API base URL/);
    expect(() =>
      assertValidApiBaseUrl('http://example.com/api/v1', false),
    ).toThrow(/HTTPS/);
    expect(assertValidApiBaseUrl('https://api.example.com/api/v1/', false)).toBe(
      'https://api.example.com/api/v1',
    );
  });
});

describe('apiClient', () => {
  test('rejects non-relative paths', async () => {
    await expect(apiRequest('https://evil.example/data')).rejects.toMatchObject({
      kind: 'invalid_response',
    });
    expect(mockFetch).not.toHaveBeenCalled();
  });

  test('attaches Bearer token and unwraps success envelope', async () => {
    setSessionTokens({ accessToken: 'tok-123', refreshToken: 'ref-456' });
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        message: 'Success',
        data: { id: 'u1' },
      }),
    });

    const data = await apiRequest<{ id: string }>('/auth/me');
    expect(data).toEqual({ id: 'u1' });
    const [, init] = mockFetch.mock.calls[0];
    expect(init.headers.Authorization).toBe('Bearer tok-123');
  });

  test('returns undefined on 204 without parsing JSON', async () => {
    const jsonSpy = jest.fn();
    mockFetch.mockResolvedValue({
      ok: true,
      status: 204,
      json: jsonSpy,
    });

    const data = await apiRequest('/auth/logout', { method: 'POST' });
    expect(data).toBeUndefined();
    expect(jsonSpy).not.toHaveBeenCalled();
  });

  test('clears session and invokes handler on 401', async () => {
    const onUnauthorized = jest.fn();
    setOnUnauthorized(onUnauthorized);
    setSessionTokens({ accessToken: 'tok-expired', refreshToken: 'ref-1' });

    mockFetch.mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({
        success: false,
        message: 'Session has expired or been revoked',
      }),
    });

    await expect(apiRequest('/auth/me')).rejects.toMatchObject({
      kind: 'unauthorized',
      status: 401,
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  test('maps 403, 429, malformed JSON, and network failure', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 403,
      json: async () => ({ success: false, message: 'Forbidden' }),
    });
    await expect(apiRequest('/employees')).rejects.toMatchObject({
      kind: 'forbidden',
      status: 403,
    });

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 429,
      json: async () => ({
        success: false,
        message: 'Too many failed login attempts.',
        details: { retryAfterSeconds: 60 },
      }),
    });
    await expect(
      apiRequest('/auth/login', { method: 'POST', auth: false }),
    ).rejects.toMatchObject({
      kind: 'rate_limited',
      status: 429,
      retryAfterSeconds: 60,
    });

    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ unexpected: true }),
    });
    await expect(apiRequest('/auth/me')).rejects.toBeInstanceOf(ApiError);

    mockFetch.mockRejectedValueOnce(new TypeError('Network request failed'));
    await expect(apiRequest('/auth/me')).rejects.toMatchObject({
      kind: 'network',
    });
  });
});
