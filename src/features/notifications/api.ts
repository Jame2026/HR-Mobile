import { ApiError, apiRequest } from '../../services/apiClient';
import type { NotificationItem } from './types';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asStringOrNull(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

export async function fetchNotifications(
  signal?: AbortSignal,
): Promise<NotificationItem[]> {
  const data = await apiRequest<unknown>('/notifications?limit=40', { signal });
  if (!Array.isArray(data)) {
    throw new ApiError(
      'invalid_response',
      'Unexpected notifications response.',
    );
  }
  return data
    .filter(isObject)
    .filter(row => typeof row.id === 'string')
    .map(row => ({
      id: row.id as string,
      title: asStringOrNull(row.title) ?? 'Notification',
      message: asStringOrNull(row.message),
      type: asStringOrNull(row.type) ?? 'info',
      source: asStringOrNull(row.source) ?? 'system',
      isRead: Boolean(row.is_read),
      createdAt: asStringOrNull(row.created_at),
    }));
}

export async function markNotificationRead(
  id: string,
  signal?: AbortSignal,
): Promise<void> {
  await apiRequest(`/notifications/${encodeURIComponent(id)}/read`, {
    method: 'POST',
    signal,
  });
}

export async function markAllNotificationsRead(
  signal?: AbortSignal,
): Promise<void> {
  await apiRequest('/notifications/read', {
    method: 'POST',
    body: { all: true },
    signal,
  });
}
