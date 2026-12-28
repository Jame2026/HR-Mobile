import { ApiError, apiRequest } from '../../services/apiClient';
import type {
  CreateWorkingOutsideInput,
  WorkingOutsideItem,
  WorkingOutsideStatus,
} from './types';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asStringOrNull(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

function parseStatus(value: unknown): WorkingOutsideStatus {
  if (value === 'checked_in' || value === 'checked_out') {
    return value;
  }
  return 'pending';
}

export async function fetchWorkingOutsideList(
  employeeId?: string | null,
  signal?: AbortSignal,
): Promise<WorkingOutsideItem[]> {
  const qs = employeeId ? `?employeeId=${encodeURIComponent(employeeId)}` : '';
  const data = await apiRequest<unknown>(`/working-outside${qs}`, { signal });
  if (!Array.isArray(data)) {
    throw new ApiError(
      'invalid_response',
      'Unexpected working-outside response.',
    );
  }

  return data
    .filter(isObject)
    .filter(row => typeof row.id === 'string')
    .map(row => ({
      id: row.id as string,
      title: asStringOrNull(row.title) ?? 'Working Outside',
      description: asStringOrNull(row.description),
      fromDate:
        asStringOrNull(row.from_date) ?? asStringOrNull(row.work_date) ?? '',
      workStatus: parseStatus(row.work_status),
      approvalStatus: asStringOrNull(row.status),
      address: asStringOrNull(row.work_address),
      checkedInAt: asStringOrNull(row.work_checked_in_at),
      checkedOutAt: asStringOrNull(row.work_checked_out_at),
    }));
}

export async function createWorkingOutsideRequest(
  input: CreateWorkingOutsideInput,
  employeeId?: string | null,
  signal?: AbortSignal,
): Promise<{ id: string }> {
  const data = await apiRequest<unknown>('/working-outside', {
    method: 'POST',
    body: {
      ...(employeeId ? { employeeId } : {}),
      title: input.title.trim(),
      workDate: input.workDate.trim(),
      ...(input.description?.trim()
        ? { description: input.description.trim() }
        : {}),
      ...(input.address?.trim() ? { address: input.address.trim() } : {}),
      requestApproval: true,
    },
    signal,
  });
  if (!isObject(data) || typeof data.id !== 'string') {
    throw new ApiError('invalid_response', 'Unexpected create response.');
  }
  return { id: data.id };
}
