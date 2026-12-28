import { ApiError, apiRequest } from '../../services/apiClient';
import type { LeaveDecisionState } from './types';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function createUuidV4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, char => {
    // eslint-disable-next-line no-bitwise
    const rand = (Math.random() * 16) | 0;
    // eslint-disable-next-line no-bitwise
    const value = char === 'x' ? rand : (rand & 0x3) | 0x8;
    return value.toString(16);
  });
}

export async function fetchLeaveDecisionState(
  leaveId: string,
  signal?: AbortSignal,
): Promise<LeaveDecisionState> {
  const data = await apiRequest<unknown>(
    `/leaves/${encodeURIComponent(leaveId)}/decision-state`,
    { signal },
  );
  if (!isObject(data) || !isObject(data.evaluation)) {
    throw new ApiError(
      'invalid_response',
      'Unexpected decision-state response.',
    );
  }
  const ev = data.evaluation;
  const eligibleStepIds = Array.isArray(ev.eligibleStepIds)
    ? ev.eligibleStepIds.filter((s): s is string => typeof s === 'string')
    : [];
  return {
    status: typeof data.status === 'string' ? data.status : 'pending',
    state: typeof ev.state === 'string' ? ev.state : 'unknown',
    eligibleStepIds,
    reason: typeof ev.reason === 'string' ? ev.reason : undefined,
  };
}

export async function submitLeaveDecision(
  leaveId: string,
  action: 'approve' | 'reject',
  stepId: string,
  note = '',
  signal?: AbortSignal,
): Promise<void> {
  await apiRequest(`/leaves/${encodeURIComponent(leaveId)}/decision`, {
    method: 'POST',
    headers: { 'Idempotency-Key': createUuidV4() },
    body: {
      action,
      stepId,
      ...(note.trim() ? { note: note.trim() } : {}),
    },
    signal,
  });
}
