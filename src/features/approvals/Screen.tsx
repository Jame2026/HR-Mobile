import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ApiError } from '../../services/apiClient';
import type { ThemePalette } from '../attendance/Screen';
import { fetchLeaves } from '../leave/api';
import type { LeaveRequestItem } from '../leave/types';
import { fetchLeaveDecisionState, submitLeaveDecision } from './api';

interface ApprovalsScreenProps {
  palette: ThemePalette;
  isSignedIn: boolean;
  selfEmployeeId: string | null;
  onRequireSignIn: () => void;
  onBack: () => void;
}

export function ApprovalsScreen({
  palette,
  isSignedIn,
  selfEmployeeId,
  onRequireSignIn,
  onBack,
}: ApprovalsScreenProps) {
  const [items, setItems] = useState<LeaveRequestItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    if (!isSignedIn) {
      setItems([]);
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const list = await fetchLeaves(
        { includeReviewing: true },
        controller.signal,
      );
      const pending = list.filter(
        row =>
          row.status.toLowerCase() === 'pending' &&
          (!selfEmployeeId || row.employeeId !== selfEmployeeId),
      );
      setItems(pending);
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'aborted') {
        return;
      }
      setError(
        err instanceof Error ? err.message : 'Unable to load approvals.',
      );
    } finally {
      abortRef.current = null;
      setLoading(false);
    }
  }, [isSignedIn, selfEmployeeId]);

  useEffect(() => {
    load();
    return () => abortRef.current?.abort();
  }, [load]);

  const handleDecision = async (
    item: LeaveRequestItem,
    action: 'approve' | 'reject',
  ) => {
    if (busyId) {
      return;
    }
    setBusyId(item.id);
    setError(null);
    setFeedback(null);
    try {
      const state = await fetchLeaveDecisionState(item.id);
      if (state.state !== 'pending' || state.eligibleStepIds.length === 0) {
        setError(
          state.reason ?? 'You are not eligible to decide this request right now.',
        );
        return;
      }
      await submitLeaveDecision(item.id, action, state.eligibleStepIds[0]);
      setFeedback(
        action === 'approve' ? 'Request approved.' : 'Request rejected.',
      );
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit decision.',
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.card, borderColor: palette.border },
      ]}>
      <View style={styles.rowBetween}>
        <Text style={[styles.title, { color: palette.text }]}>Approvals</Text>
        <Pressable onPress={onBack} accessibilityRole="button">
          <Text style={[styles.linkText, { color: palette.accent }]}>Back</Text>
        </Pressable>
      </View>

      {!isSignedIn ? (
        <>
          <Text style={[styles.body, { color: palette.textMuted }]}>
            Sign in to review pending team leave requests.
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
            onPress={onRequireSignIn}>
            <Text style={styles.primaryButtonText}>Sign in</Text>
          </Pressable>
        </>
      ) : (
        <>
          {error ? (
            <Text style={styles.errorText} accessibilityRole="alert">
              {error}
            </Text>
          ) : null}
          {feedback ? (
            <Text style={styles.successText}>{feedback}</Text>
          ) : null}
          {loading && items.length === 0 ? (
            <View style={styles.centerPad}>
              <ActivityIndicator color={palette.accent} />
            </View>
          ) : items.length === 0 ? (
            <Text style={[styles.body, { color: palette.textMuted }]}>
              No pending requests waiting for your approval.
            </Text>
          ) : (
            items.map(item => {
              const isBusy = busyId === item.id;
              return (
                <View
                  key={item.id}
                  style={[
                    styles.itemRow,
                    { borderColor: palette.border, backgroundColor: palette.bg },
                  ]}>
                  <Text style={[styles.itemTitle, { color: palette.text }]}>
                    {item.employeeName ?? 'Employee'} — {item.leaveType}
                  </Text>
                  <Text style={[styles.meta, { color: palette.textMuted }]}>
                    {item.startDate} to {item.endDate} ({item.days} day
                    {item.days === 1 ? '' : 's'})
                  </Text>
                  {item.reason ? (
                    <Text style={[styles.body, { color: palette.textMuted }]}>
                      {item.reason}
                    </Text>
                  ) : null}
                  {item.managedByGlobalApproval ? (
                    <Text style={[styles.meta, { color: palette.accent }]}>
                      Managed by Administrator approval flow — open web portal
                      to decide.
                    </Text>
                  ) : (
                    <View style={styles.btnRow}>
                      <Pressable
                        style={({ pressed }) => [
                          styles.approveBtn,
                          isBusy && styles.disabled,
                          pressed && styles.pressed,
                        ]}
                        disabled={isBusy}
                        onPress={() => handleDecision(item, 'approve')}
                        accessibilityRole="button">
                        <Text style={styles.btnText}>Approve</Text>
                      </Pressable>
                      <Pressable
                        style={({ pressed }) => [
                          styles.rejectBtn,
                          isBusy && styles.disabled,
                          pressed && styles.pressed,
                        ]}
                        disabled={isBusy}
                        onPress={() => handleDecision(item, 'reject')}
                        accessibilityRole="button">
                        <Text style={styles.btnText}>Reject</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 10 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: { fontSize: 19, fontWeight: '700' },
  body: { fontSize: 14, lineHeight: 20 },
  meta: { fontSize: 12 },
  linkText: { fontSize: 13, fontWeight: '600' },
  centerPad: { paddingVertical: 16, alignItems: 'center' },
  primaryButton: {
    backgroundColor: '#5B67E5',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  itemRow: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 6 },
  itemTitle: { fontSize: 14, fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  approveBtn: {
    flex: 1,
    backgroundColor: '#15803D',
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
  },
  rejectBtn: {
    flex: 1,
    backgroundColor: '#DC2626',
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
  },
  btnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  errorText: { color: '#DC2626', fontSize: 13 },
  successText: { color: '#15803D', fontSize: 13, fontWeight: '600' },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.8 },
});
