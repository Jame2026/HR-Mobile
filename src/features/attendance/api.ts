import { ApiError, apiRequest } from '../../services/apiClient';
import type {
  CheckActionInput,
  GeofenceState,
  TodayShiftInfo,
} from './types';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asStringOrNull(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

export function todayIsoDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function fetchGeofenceState(
  date: string,
  signal?: AbortSignal,
): Promise<GeofenceState> {
  const data = await apiRequest<unknown>(
    `/attendance/geofence-state?date=${encodeURIComponent(date)}`,
    { signal },
  );
  if (!isObject(data)) {
    throw new ApiError('invalid_response', 'Unexpected attendance response.');
  }

  const rawRecord = data.todayRecord;
  let todayRecord: GeofenceState['todayRecord'] = null;
  if (isObject(rawRecord) && typeof rawRecord.id === 'string') {
    todayRecord = {
      id: rawRecord.id,
      clockIn: asStringOrNull(rawRecord.clock_in),
      clockOut: asStringOrNull(rawRecord.clock_out),
      notes: asStringOrNull(rawRecord.notes),
    };
  }

  return {
    todayRecord,
    outsideTaskCount: Array.isArray(data.outsideTasks)
      ? data.outsideTasks.length
      : 0,
    shiftAssignmentCount: Array.isArray(data.shiftAssignments)
      ? data.shiftAssignments.length
      : 0,
  };
}

export async function fetchMyShiftToday(
  signal?: AbortSignal,
): Promise<TodayShiftInfo> {
  const data = await apiRequest<unknown>('/attendance/my-shift-today', {
    signal,
  });
  if (!isObject(data)) {
    throw new ApiError('invalid_response', 'Unexpected shift response.');
  }
  const shift = isObject(data.shift) ? data.shift : data;
  return {
    shiftName: asStringOrNull(shift.name) ?? asStringOrNull(data.shiftName),
    startTime:
      asStringOrNull(shift.start_time) ?? asStringOrNull(data.startTime),
    endTime: asStringOrNull(shift.end_time) ?? asStringOrNull(data.endTime),
    lateReasonRequired: Boolean(
      data.lateReasonRequired ?? data.requiresLateReason ?? data.isLate,
    ),
    earlyReasonRequired: Boolean(
      data.earlyReasonRequired ?? data.requiresEarlyReason ?? data.isEarly,
    ),
  };
}

export async function submitCheckIn(
  input: CheckActionInput,
  signal?: AbortSignal,
): Promise<void> {
  await apiRequest('/attendance/check-in', {
    method: 'POST',
    body: {
      ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
      ...(input.lateReason?.trim()
        ? { lateReason: input.lateReason.trim() }
        : {}),
    },
    signal,
  });
}

export async function submitCheckOut(
  input: CheckActionInput,
  signal?: AbortSignal,
): Promise<void> {
  await apiRequest('/attendance/check-out', {
    method: 'POST',
    body: {
      ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
      ...(input.earlyReason?.trim()
        ? { earlyReason: input.earlyReason.trim() }
        : {}),
    },
    signal,
  });
}
