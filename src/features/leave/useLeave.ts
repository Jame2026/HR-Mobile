import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../services/apiClient';
import { applyLeaveRequest, cancelLeaveRequest, fetchLeaves } from './api';
import type { ApplyLeaveInput, LeaveRequestItem } from './types';

export function useLeave(enabled: boolean, employeeId?: string | null) {
  const [items, setItems] = useState<LeaveRequestItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const generationRef = useRef(0);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const load = useCallback(async () => {
    if (!enabled) {
      cancel();
      setItems([]);
      setError(null);
      setFeedback(null);
      setLoading(false);
      return;
    }

    cancel();
    const controller = new AbortController();
    abortRef.current = controller;
    const generation = ++generationRef.current;

    setLoading(true);
    setError(null);

    try {
      const list = await fetchLeaves({ employeeId }, controller.signal);
      if (generation !== generationRef.current) {
        return;
      }
      setItems(list);
    } catch (err) {
      if (generation !== generationRef.current) {
        return;
      }
      if (err instanceof ApiError && err.kind === 'aborted') {
        return;
      }
      setError(
        err instanceof Error ? err.message : 'Unable to load leave requests.',
      );
    } finally {
      if (generation === generationRef.current) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  }, [cancel, employeeId, enabled]);

  useEffect(() => {
    load();
    return cancel;
  }, [cancel, load]);

  const apply = useCallback(
    async (input: ApplyLeaveInput) => {
      if (!enabled || submitting) {
        return false;
      }
      if (!input.leaveTypeId.trim()) {
        setError('Leave type ID is required.');
        return false;
      }
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(input.startDate.trim()) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(input.endDate.trim())
      ) {
        setError('Use YYYY-MM-DD for start and end dates.');
        return false;
      }
      if (!(input.days > 0)) {
        setError('Days must be greater than 0.');
        return false;
      }

      setSubmitting(true);
      setError(null);
      setFeedback(null);
      try {
        await applyLeaveRequest(input);
        setFeedback('Leave request submitted.');
        await load();
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to submit leave request.',
        );
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [enabled, load, submitting],
  );

  const cancelLeave = useCallback(
    async (leaveId: string) => {
      if (!enabled || submitting) {
        return false;
      }
      setSubmitting(true);
      setError(null);
      setFeedback(null);
      try {
        await cancelLeaveRequest(leaveId);
        setFeedback('Leave request cancelled.');
        await load();
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to cancel leave request.',
        );
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [enabled, load, submitting],
  );

  return {
    items,
    loading,
    submitting,
    error,
    feedback,
    refresh: load,
    apply,
    cancelLeave,
  };
}
