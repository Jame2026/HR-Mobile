import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../services/apiClient';
import { createWorkingOutsideRequest, fetchWorkingOutsideList } from './api';
import type { CreateWorkingOutsideInput, WorkingOutsideItem } from './types';

export function useWorkingOutside(
  enabled: boolean,
  employeeId?: string | null,
) {
  const [items, setItems] = useState<WorkingOutsideItem[]>([]);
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
      const list = await fetchWorkingOutsideList(employeeId, controller.signal);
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
        err instanceof Error
          ? err.message
          : 'Unable to load working-outside records.',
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

  const submitRequest = useCallback(
    async (input: CreateWorkingOutsideInput) => {
      if (!enabled || submitting) {
        return false;
      }
      if (!input.title.trim()) {
        setError('Enter a title for the outside-work request.');
        return false;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(input.workDate.trim())) {
        setError('Use YYYY-MM-DD for the work date.');
        return false;
      }

      setSubmitting(true);
      setError(null);
      setFeedback(null);
      try {
        await createWorkingOutsideRequest(input, employeeId);
        setFeedback('Outside-work request submitted for approval.');
        await load();
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to submit working-outside request.',
        );
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [employeeId, enabled, load, submitting],
  );

  return {
    items,
    loading,
    submitting,
    error,
    feedback,
    refresh: load,
    submitRequest,
  };
}
