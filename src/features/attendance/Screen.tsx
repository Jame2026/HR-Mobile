import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { useAttendance } from './useAttendance';

export interface ThemePalette {
  bg: string;
  headerBg: string;
  card: string;
  border: string;
  text: string;
  textMuted: string;
  iconCircle: string;
  accent: string;
  activeTabBg: string;
}

interface AttendanceScreenProps {
  palette: ThemePalette;
  isSignedIn: boolean;
  attendance: ReturnType<typeof useAttendance>;
  onRequireSignIn: () => void;
}

function formatClockTime(value: string | null): string {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function AttendanceScreen({
  palette,
  isSignedIn,
  attendance,
  onRequireSignIn,
}: AttendanceScreenProps) {
  const [notes, setNotes] = useState('');
  const [reason, setReason] = useState('');

  if (!isSignedIn) {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        <Text style={[styles.title, { color: palette.text }]}>Attendance</Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          Sign in to check in, check out, and view today&apos;s shift status.
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
          onPress={onRequireSignIn}
          accessibilityRole="button"
          accessibilityLabel="Sign in for Attendance">
          <Text style={styles.primaryButtonText}>Sign in</Text>
        </Pressable>
      </View>
    );
  }

  const record = attendance.state?.todayRecord ?? null;
  const isCheckedIn = Boolean(record?.clockIn && !record?.clockOut);
  const isCheckedOut = Boolean(record?.clockIn && record?.clockOut);
  const needsLateReason = Boolean(
    !isCheckedIn && !isCheckedOut && attendance.shift?.lateReasonRequired,
  );
  const needsEarlyReason = Boolean(
    isCheckedIn && attendance.shift?.earlyReasonRequired,
  );

  const handleAction = async () => {
    const ok = isCheckedIn
      ? await attendance.checkOut({ notes, earlyReason: reason })
      : await attendance.checkIn({ notes, lateReason: reason });
    if (ok) {
      setNotes('');
      setReason('');
    }
  };

  return (
    <View style={styles.stack}>
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.title, { color: palette.text }]}>
            Today&apos;s Attendance
          </Text>
          <Pressable
            onPress={attendance.refresh}
            disabled={attendance.loading}
            accessibilityRole="button"
            accessibilityLabel="Refresh attendance">
            <Text style={[styles.linkText, { color: palette.accent }]}>
              Refresh
            </Text>
          </Pressable>
        </View>

        {attendance.loading && !attendance.state ? (
          <View style={styles.centerPad}>
            <ActivityIndicator color={palette.accent} />
          </View>
        ) : (
          <>
            {attendance.shift?.shiftName ? (
              <Text style={[styles.meta, { color: palette.textMuted }]}>
                Shift: {attendance.shift.shiftName}
                {attendance.shift.startTime && attendance.shift.endTime
                  ? ` (${attendance.shift.startTime.slice(0, 5)}–${attendance.shift.endTime.slice(0, 5)})`
                  : ''}
              </Text>
            ) : null}

            <View style={styles.statRow}>
              <View
                style={[
                  styles.statBox,
                  {
                    backgroundColor: palette.iconCircle,
                    borderColor: palette.border,
                  },
                ]}>
                <Text style={[styles.statLabel, { color: palette.textMuted }]}>
                  Check In
                </Text>
                <Text style={[styles.statValue, { color: palette.text }]}>
                  {formatClockTime(record?.clockIn ?? null)}
                </Text>
              </View>
              <View
                style={[
                  styles.statBox,
                  {
                    backgroundColor: palette.iconCircle,
                    borderColor: palette.border,
                  },
                ]}>
                <Text style={[styles.statLabel, { color: palette.textMuted }]}>
                  Check Out
                </Text>
                <Text style={[styles.statValue, { color: palette.text }]}>
                  {formatClockTime(record?.clockOut ?? null)}
                </Text>
              </View>
            </View>

            {attendance.error ? (
              <Text style={styles.errorText} accessibilityRole="alert">
                {attendance.error}
              </Text>
            ) : null}

            {attendance.feedback ? (
              <Text style={styles.successText}>{attendance.feedback}</Text>
            ) : null}

            {!isCheckedOut ? (
              <>
                {needsLateReason || needsEarlyReason ? (
                  <View style={styles.field}>
                    <Text style={[styles.label, { color: palette.textMuted }]}>
                      {needsLateReason
                        ? 'Late check-in reason'
                        : 'Early check-out reason'}
                    </Text>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          color: palette.text,
                          borderColor: palette.border,
                          backgroundColor: palette.bg,
                        },
                      ]}
                      value={reason}
                      onChangeText={setReason}
                      placeholder="Enter reason"
                      placeholderTextColor={palette.textMuted}
                      editable={!attendance.submitting}
                    />
                  </View>
                ) : null}

                <View style={styles.field}>
                  <Text style={[styles.label, { color: palette.textMuted }]}>
                    Notes (optional)
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        color: palette.text,
                        borderColor: palette.border,
                        backgroundColor: palette.bg,
                      },
                    ]}
                    value={notes}
                    onChangeText={setNotes}
                    placeholder="Add a note"
                    placeholderTextColor={palette.textMuted}
                    editable={!attendance.submitting}
                  />
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.primaryButton,
                    isCheckedIn && styles.checkoutButton,
                    attendance.submitting && styles.disabled,
                    pressed && styles.pressed,
                  ]}
                  onPress={handleAction}
                  disabled={attendance.submitting}
                  accessibilityRole="button"
                  accessibilityLabel={isCheckedIn ? 'Check Out' : 'Check In'}>
                  {attendance.submitting ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryButtonText}>
                      {isCheckedIn ? 'Check Out' : 'Check In'}
                    </Text>
                  )}
                </Pressable>
              </>
            ) : (
              <Text style={[styles.body, { color: palette.textMuted }]}>
                You have completed today&apos;s check-in and check-out.
              </Text>
            )}
          </>
        )}
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          Summary
        </Text>
        <Text style={[styles.meta, { color: palette.textMuted }]}>
          Outside tasks: {attendance.state?.outsideTaskCount ?? 0}
        </Text>
        <Text style={[styles.meta, { color: palette.textMuted }]}>
          Assigned shifts: {attendance.state?.shiftAssignmentCount ?? 0}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 14 },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 19, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  body: { fontSize: 14, lineHeight: 20 },
  meta: { fontSize: 13 },
  linkText: { fontSize: 13, fontWeight: '600' },
  centerPad: { paddingVertical: 20, alignItems: 'center' },
  statRow: { flexDirection: 'row', gap: 10, marginVertical: 4 },
  statBox: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  statLabel: { fontSize: 12, fontWeight: '500' },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  primaryButton: {
    backgroundColor: '#5B67E5',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  checkoutButton: { backgroundColor: '#DC2626' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  errorText: { color: '#DC2626', fontSize: 13 },
  successText: { color: '#15803D', fontSize: 13, fontWeight: '600' },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.8 },
});
