import {
  getCurrentUserRequest,
  loginRequest,
} from '../src/features/auth/api';
import {
  clearSessionTokens,
  setSessionTokens,
} from '../src/services/apiClient';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  globalThis.fetch = mockFetch as unknown as typeof fetch;
  clearSessionTokens();
});

describe('auth api', () => {
  test('maps a valid login response fixture', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        message: 'Success',
        data: {
          accessToken: 'acc-1',
          refreshToken: 'ref-1',
          expiresAt: 1700000000,
          telegramOtpEnabled: false,
          user: { id: 'u-1', email: 'jane@example.com', role: 'STAFF' },
          employee: {
            id: 'e-1',
            employeeCode: 'EMP-001',
            firstName: 'Jane',
            lastName: 'Doe',
            email: 'jane@example.com',
            phone: null,
            role: 'STAFF',
            branchId: 'b-1',
            department: 'HR',
          },
        },
      }),
    });

    const result = await loginRequest('jane@example.com', 'secret123');
    expect(result.accessToken).toBe('acc-1');
    expect(result.user.role).toBe('STAFF');
    expect(result.employee?.employeeCode).toBe('EMP-001');
  });

  test('rejects login response with missing tokens', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        message: 'Success',
        data: { user: { id: 'u-1', role: 'STAFF' } },
      }),
    });

    await expect(
      loginRequest('jane@example.com', 'secret123'),
    ).rejects.toMatchObject({ kind: 'invalid_response' });
  });

  test('maps /auth/me response with null employee', async () => {
    setSessionTokens({ accessToken: 'acc-1', refreshToken: 'ref-1' });
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        message: 'Success',
        data: {
          id: 'u-1',
          email: 'jane@example.com',
          role: 'STAFF',
          last_sign_in_at: null,
          employee: null,
        },
      }),
    });

    const profile = await getCurrentUserRequest();
    expect(profile).toEqual({
      id: 'u-1',
      email: 'jane@example.com',
      role: 'STAFF',
      lastSignInAt: null,
      employee: null,
    });
  });
});
