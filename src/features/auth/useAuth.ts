import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ApiError,
  clearSessionTokens,
  setOnUnauthorized,
  setSessionTokens,
} from '../../services/apiClient';
import {
  getCurrentUserRequest,
  loginRequest,
  logoutRequest,
} from './api';
import type { CurrentUserProfile } from './types';

export type AuthStatus =
  | 'signed_out'
  | 'signing_in'
  | 'loading_profile'
  | 'signed_in';

export function useAuth() {
  const [status, setStatus] = useState<AuthStatus>('signed_out');
  const [profile, setProfile] = useState<CurrentUserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshingProfile, setIsRefreshingProfile] = useState(false);

  const requestRef = useRef<AbortController | null>(null);
  const sessionGenerationRef = useRef(0);

  const abortInFlight = useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
  }, []);

  const resetToSignedOut = useCallback(
    (message: string | null = null) => {
      sessionGenerationRef.current += 1;
      abortInFlight();
      clearSessionTokens();
      setProfile(null);
      setIsRefreshingProfile(false);
      setError(message);
      setStatus('signed_out');
    },
    [abortInFlight],
  );

  useEffect(() => {
    setOnUnauthorized(() => {
      resetToSignedOut('Your session has expired. Please sign in again.');
    });
    return () => {
      setOnUnauthorized(null);
      abortInFlight();
    };
  }, [abortInFlight, resetToSignedOut]);

  const loadProfile = useCallback(
    async (isRefresh = false) => {
      if (isRefreshingProfile && isRefresh) {
        return;
      }

      abortInFlight();
      const controller = new AbortController();
      requestRef.current = controller;
      const generation = sessionGenerationRef.current;

      setError(null);
      if (isRefresh) {
        setIsRefreshingProfile(true);
      } else {
        setStatus('loading_profile');
      }

      try {
        const currentUser = await getCurrentUserRequest(controller.signal);
        if (generation !== sessionGenerationRef.current) {
          return;
        }
        setProfile(currentUser);
        setStatus('signed_in');
      } catch (err) {
        if (generation !== sessionGenerationRef.current) {
          return;
        }
        if (err instanceof ApiError && err.kind === 'aborted') {
          return;
        }
        if (err instanceof ApiError && err.kind === 'unauthorized') {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load your profile. Please try again.',
        );
        setStatus('signed_in');
      } finally {
        if (generation === sessionGenerationRef.current) {
          requestRef.current = null;
          setIsRefreshingProfile(false);
        }
      }
    },
    [abortInFlight, isRefreshingProfile],
  );

  const signIn = useCallback(
    async (identifier: string, password: string) => {
      if (status === 'signing_in' || status === 'loading_profile') {
        return;
      }

      const trimmedIdentifier = identifier.trim();
      if (!trimmedIdentifier) {
        setError('Enter your email address or phone number.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }

      abortInFlight();
      const controller = new AbortController();
      requestRef.current = controller;
      const generation = ++sessionGenerationRef.current;

      setError(null);
      setStatus('signing_in');

      try {
        const result = await loginRequest(
          trimmedIdentifier,
          password,
          controller.signal,
        );
        if (generation !== sessionGenerationRef.current) {
          return;
        }

        setSessionTokens({
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        });

        setProfile({
          id: result.user.id,
          email: result.user.email || null,
          role: result.user.role,
          lastSignInAt: null,
          employee: result.employee,
        });

        setStatus('loading_profile');
        const currentUser = await getCurrentUserRequest(controller.signal);
        if (generation !== sessionGenerationRef.current) {
          return;
        }
        setProfile(currentUser);
        setStatus('signed_in');
      } catch (err) {
        if (generation !== sessionGenerationRef.current) {
          return;
        }
        if (err instanceof ApiError && err.kind === 'aborted') {
          return;
        }
        if (err instanceof ApiError && err.kind === 'unauthorized') {
          clearSessionTokens();
          setProfile(null);
          setStatus('signed_out');
          setError(err.message);
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to sign in. Please try again.',
        );
        setStatus(profile ? 'signed_in' : 'signed_out');
      } finally {
        if (generation === sessionGenerationRef.current) {
          requestRef.current = null;
        }
      }
    },
    [abortInFlight, profile, status],
  );

  const signOut = useCallback(async () => {
    const refreshTokenPromise = logoutRequest().catch(() => {
      // Local sign-out must always succeed even if the server is unreachable.
    });
    resetToSignedOut(null);
    await refreshTokenPromise;
  }, [resetToSignedOut]);

  return {
    status,
    profile,
    error,
    isRefreshingProfile,
    signIn,
    refreshProfile: () => loadProfile(true),
    signOut,
  };
}
