import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../services/apiClient';
import {
  fetchGeofenceState,
  fetchMyShiftToday,
  submitCheckIn,
  submitCheckOut,
  todayIsoDate,
} from './api';
import type {
  CheckActionInput,
  GeofenceState,
  TodayShiftInfo,
} from './types';

export function useAttendance(enabled: boolean) {
  const [state, setState] = useState<GeofenceState | null>(null);
  const [shift, setShift] = useState<TodayShiftInfo | null>(null);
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
      setState(null);
      setShift(null);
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
      const date = todayIsoDate();
      const [geofence, shiftInfo] = await Promise.all([
        fetchGeofenceState(date, controller.signal),
        fetchMyShiftToday(controller.signal).catch(() => null),
      ]);
      if (generation !== generationRef.current) {
        return;
      }
      setState(geofence);
      setShift(shiftInfo);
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
          : 'Unable to load attendance status.',
      );
    } finally {
      if (generation === generationRef.current) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  }, [cancel, enabled]);

  useEffect(() => {
    load();
    return cancel;
  }, [cancel, load]);

  const checkIn = useCallback(
    async (input: CheckActionInput) => {
      if (!enabled || submitting) {
        return false;
      }
      setSubmitting(true);
      setError(null);
      setFeedback(null);
      try {
        await submitCheckIn(input);
        setFeedback('Checked in successfully.');
        await load();
        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to check in right now.',
        );
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [enabled, load, submitting],
  );

  const checkOut = useCallback(
    async (input: CheckActionInput) => {
      if (!enabled || submitting) {
        return false;
      }
      setSubmitting(true);
      setError(null);
      setFeedback(null);
      try {
        await submitCheckOut(input);
        setFeedback('Checked out successfully.');
        await load();
        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to check out right now.',
        );
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [enabled, load, submitting],
  );

  return {
    state,
    shift,
    loading,
    submitting,
    error,
    feedback,
    refresh: load,
    checkIn,
    checkOut,
    clearFeedback: () => setFeedback(null),
  };
}
