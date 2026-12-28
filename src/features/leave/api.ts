import { ApiError, apiRequest } from '../../services/apiClient';
import type { ApplyLeaveInput, LeaveRequestItem } from './types';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asStringOrNull(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

function asDateOnly(value: unknown): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.slice(0, 10);
}

function formatEmployee(value: unknown): string | null {
  if (!isObject(value)) {
    return null;
  }
  const display =
    asStringOrNull(value.display_name) ?? asStringOrNull(value.full_name);
  if (display) {
    return display;
  }
  const parts = [
    asStringOrNull(value.first_name),
    asStringOrNull(value.last_name),
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : asStringOrNull(value.email);
}

export async function fetchLeaves(
  options: { employeeId?: string | null; includeReviewing?: boolean } = {},
  signal?: AbortSignal,
): Promise<LeaveRequestItem[]> {
  const params: string[] = [];
  if (options.employeeId) {
    params.push(`employeeId=${encodeURIComponent(options.employeeId)}`);
  }
  if (options.includeReviewing) {
    params.push('includeReviewing=true');
  }
  const qs = params.length > 0 ? `?${params.join('&')}` : '';
  const data = await apiRequest<unknown>(`/leaves${qs}`, { signal });
  if (!Array.isArray(data)) {
    throw new ApiError('invalid_response', 'Unexpected leave list response.');
  }

  return data
    .filter(isObject)
    .filter(row => typeof row.id === 'string')
    .map(row => ({
      id: row.id as string,
      employeeId: asStringOrNull(row.employee_id) ?? '',
      employeeName: formatEmployee(row.employees),
      leaveType: asStringOrNull(row.leave_type) ?? 'Leave',
      startDate: asDateOnly(row.start_date),
      endDate: asDateOnly(row.end_date),
      days: typeof row.days === 'number' ? row.days : Number(row.days) || 0,
      period: asStringOrNull(row.period),
      reason: asStringOrNull(row.reason),
      status: asStringOrNull(row.status) ?? 'pending',
      managedByGlobalApproval: Boolean(row.managed_by_global_approval),
    }));
}

export async function applyLeaveRequest(
  input: ApplyLeaveInput,
  signal?: AbortSignal,
): Promise<void> {
  await apiRequest('/leaves/apply', {
    method: 'POST',
    body: {
      leaveTypeId: input.leaveTypeId.trim(),
      startDate: input.startDate.trim(),
      endDate: input.endDate.trim(),
      days: input.days,
      ...(input.reason?.trim() ? { reason: input.reason.trim() } : {}),
    },
    signal,
  });
}

export async function cancelLeaveRequest(
  leaveId: string,
  reason = '',
  signal?: AbortSignal,
): Promise<void> {
  await apiRequest(`/leaves/${encodeURIComponent(leaveId)}/cancel`, {
    method: 'POST',
    body: { reason: reason.trim() },
    signal,
  });
}
