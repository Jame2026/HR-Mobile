import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ThemePalette } from '../attendance/Screen';
import type { useLeave } from './useLeave';

interface LeaveScreenProps {
  palette: ThemePalette;
  isSignedIn: boolean;
  leave: ReturnType<typeof useLeave>;
  onRequireSignIn: () => void;
}

export function LeaveScreen({
  palette,
  isSignedIn,
  leave,
  onRequireSignIn,
}: LeaveScreenProps) {
  if (!isSignedIn) {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        <Text style={[styles.title, { color: palette.text }]}>Leave</Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          Sign in to view your leave requests and cancel pending requests.
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
          onPress={onRequireSignIn}
          accessibilityRole="button"
          accessibilityLabel="Sign in for Leave">
          <Text style={styles.primaryButtonText}>Sign in</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.stack}>
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.title, { color: palette.text }]}>
            My Leave Requests
          </Text>
          <Pressable
            onPress={leave.refresh}
            disabled={leave.loading}
            accessibilityRole="button"
            accessibilityLabel="Refresh leave requests">
            <Text style={[styles.linkText, { color: palette.accent }]}>
              Refresh
            </Text>
          </Pressable>
        </View>

        {leave.error ? (
          <Text style={styles.errorText} accessibilityRole="alert">
            {leave.error}
          </Text>
        ) : null}
        {leave.feedback ? (
          <Text style={styles.successText}>{leave.feedback}</Text>
        ) : null}

        {leave.loading && leave.items.length === 0 ? (
          <View style={styles.centerPad}>
            <ActivityIndicator color={palette.accent} />
          </View>
        ) : leave.items.length === 0 ? (
          <Text style={[styles.body, { color: palette.textMuted }]}>
            No leave requests found.
          </Text>
        ) : (
          leave.items.map(item => {
            const isPending = item.status.toLowerCase() === 'pending';
            return (
              <View
                key={item.id}
                style={[
                  styles.itemRow,
                  { borderColor: palette.border, backgroundColor: palette.bg },
                ]}>
                <View style={styles.rowBetween}>
                  <Text
                    style={[styles.itemTitle, { color: palette.text }]}
                    numberOfLines={1}>
                    {item.leaveType}
                  </Text>
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: palette.iconCircle },
                    ]}>
                    <Text style={[styles.badgeText, { color: palette.accent }]}>
                      {item.status}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.meta, { color: palette.textMuted }]}>
                  {item.startDate} to {item.endDate} ({item.days} day
                  {item.days === 1 ? '' : 's'})
                </Text>
                {item.reason ? (
                  <Text style={[styles.body, { color: palette.textMuted }]}>
                    {item.reason}
                  </Text>
                ) : null}
                {isPending ? (
                  <Pressable
                    style={({ pressed }) => [
                      styles.cancelButton,
                      leave.submitting && styles.disabled,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => leave.cancelLeave(item.id)}
                    disabled={leave.submitting}
                    accessibilityRole="button"
                    accessibilityLabel={`Cancel ${item.leaveType} request`}>
                    <Text style={styles.cancelButtonText}>Cancel request</Text>
                  </Pressable>
                ) : null}
              </View>
            );
          })
        )}
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          Apply for Leave
        </Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          Leave submission uses POST /leaves/apply and requires a server
          leaveTypeId. Connect the leave-types list endpoint before enabling the
          mobile picker form.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 14 },
  card: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 10 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: { fontSize: 19, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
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
  itemRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  itemTitle: { flex: 1, fontSize: 14, fontWeight: '700' },
  badge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  cancelButton: {
    alignSelf: 'flex-start',
    marginTop: 2,
    borderWidth: 1,
    borderColor: '#DC2626',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  cancelButtonText: { color: '#DC2626', fontSize: 12, fontWeight: '600' },
  errorText: { color: '#DC2626', fontSize: 13 },
  successText: { color: '#15803D', fontSize: 13, fontWeight: '600' },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.8 },
});
