import {
  ApiError,
  apiRequest,
  getRefreshToken,
} from '../../services/apiClient';
import type {
  AuthEmployeeSummary,
  CurrentUserProfile,
  LoginResult,
} from './types';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asNullableString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function parseEmployee(value: unknown): AuthEmployeeSummary | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (!isObject(value) || typeof value.id !== 'string') {
    throw new ApiError(
      'invalid_response',
      'Unexpected employee profile format received from the server.',
    );
  }
  return {
    id: value.id,
    employeeCode: asNullableString(value.employeeCode),
    firstName: asNullableString(value.firstName),
    lastName: asNullableString(value.lastName),
    phone: asNullableString(value.phone),
    department: asNullableString(value.department),
    position: asNullableString(value.position),
    branchId: asNullableString(value.branchId),
    role: asNullableString(value.role),
    status: asNullableString(value.status),
  };
}

export async function loginRequest(
  identifier: string,
  password: string,
  signal?: AbortSignal,
): Promise<LoginResult> {
  const data = await apiRequest<unknown>('/auth/login', {
    method: 'POST',
    body: { email: identifier.trim(), password },
    auth: false,
    signal,
  });

  if (
    !isObject(data) ||
    typeof data.accessToken !== 'string' ||
    typeof data.refreshToken !== 'string' ||
    typeof data.expiresAt !== 'number' ||
    !isObject(data.user) ||
    typeof data.user.id !== 'string' ||
    typeof data.user.role !== 'string'
  ) {
    throw new ApiError(
      'invalid_response',
      'Unexpected sign-in response format received from the server.',
    );
  }

  return {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    expiresAt: data.expiresAt,
    telegramOtpEnabled: Boolean(data.telegramOtpEnabled),
    user: {
      id: data.user.id,
      email: typeof data.user.email === 'string' ? data.user.email : '',
      role: data.user.role,
    },
    employee: parseEmployee(data.employee),
  };
}

export async function getCurrentUserRequest(
  signal?: AbortSignal,
): Promise<CurrentUserProfile> {
  const data = await apiRequest<unknown>('/auth/me', {
    method: 'GET',
    auth: true,
    signal,
  });

  if (
    !isObject(data) ||
    typeof data.id !== 'string' ||
    typeof data.role !== 'string'
  ) {
    throw new ApiError(
      'invalid_response',
      'Unexpected profile response format received from the server.',
    );
  }

  return {
    id: data.id,
    email: asNullableString(data.email),
    role: data.role,
    lastSignInAt: asNullableString(data.last_sign_in_at),
    employee: parseEmployee(data.employee),
  };
}

export async function logoutRequest(): Promise<void> {
  const refreshToken = getRefreshToken();
  await apiRequest<unknown>('/auth/logout', {
    method: 'POST',
    body: refreshToken ? { refreshToken } : {},
    auth: false,
  });
}
