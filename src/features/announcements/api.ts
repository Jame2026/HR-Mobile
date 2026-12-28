import { ApiError, apiRequest } from '../../services/apiClient';
import type { AnnouncementItem } from './types';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asStringOrNull(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

function parsePriority(value: unknown): AnnouncementItem['priority'] {
  if (value === 'urgent' || value === 'high') {
    return value;
  }
  return 'normal';
}

export async function fetchAnnouncements(
  branchId: string,
  signal?: AbortSignal,
): Promise<AnnouncementItem[]> {
  const data = await apiRequest<unknown>(
    `/announcements?branchId=${encodeURIComponent(branchId)}`,
    { signal },
  );
  if (!Array.isArray(data)) {
    throw new ApiError(
      'invalid_response',
      'Unexpected announcements response.',
    );
  }
  return data
    .filter(isObject)
    .filter(row => typeof row.id === 'string')
    .map(row => ({
      id: row.id as string,
      title: asStringOrNull(row.title) ?? 'Announcement',
      content: asStringOrNull(row.content) ?? '',
      category: asStringOrNull(row.category) ?? 'General',
      priority: parsePriority(row.priority),
      authorName: asStringOrNull(row.author_name),
      pinned: Boolean(row.pinned),
      publishedAt: asStringOrNull(row.published_at),
    }));
}

export async function fetchAcknowledgedAnnouncementIds(
  signal?: AbortSignal,
): Promise<string[]> {
  const data = await apiRequest<unknown>('/announcements/acknowledgements', {
    signal,
  });
  if (!Array.isArray(data)) {
    return [];
  }
  return data.filter((id): id is string => typeof id === 'string');
}

export async function acknowledgeAnnouncement(
  id: string,
  signal?: AbortSignal,
): Promise<void> {
  await apiRequest(`/announcements/${encodeURIComponent(id)}/acknowledge`, {
    method: 'POST',
    signal,
  });
}
