import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { todayIsoDate } from '../attendance/api';
import type { ThemePalette } from '../attendance/Screen';
import type { useWorkingOutside } from './useWorkingOutside';

interface WorkingOutsideScreenProps {
  palette: ThemePalette;
  isSignedIn: boolean;
  workingOutside: ReturnType<typeof useWorkingOutside>;
  onRequireSignIn: () => void;
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  checked_in: 'Checked In',
  checked_out: 'Completed',
};

export function WorkingOutsideScreen({
  palette,
  isSignedIn,
  workingOutside,
  onRequireSignIn,
}: WorkingOutsideScreenProps) {
  const [title, setTitle] = useState('');
  const [workDate, setWorkDate] = useState(todayIsoDate());
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');

  if (!isSignedIn) {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        <Text style={[styles.title, { color: palette.text }]}>
          Working Outside
        </Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          Sign in to submit and track your outside-work requests.
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
          onPress={onRequireSignIn}
          accessibilityRole="button"
          accessibilityLabel="Sign in for Working Outside">
          <Text style={styles.primaryButtonText}>Sign in</Text>
        </Pressable>
      </View>
    );
  }

  const handleSubmit = async () => {
    const ok = await workingOutside.submitRequest({
      title,
      workDate,
      address,
      description,
    });
    if (ok) {
      setTitle('');
      setAddress('');
      setDescription('');
    }
  };

  return (
    <View style={styles.stack}>
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        <Text style={[styles.title, { color: palette.text }]}>
          New Outside Request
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
          value={title}
          onChangeText={setTitle}
          placeholder="Title (e.g. Client site visit)"
          placeholderTextColor={palette.textMuted}
          editable={!workingOutside.submitting}
        />
        <TextInput
          style={[
            styles.input,
            {
              color: palette.text,
              borderColor: palette.border,
              backgroundColor: palette.bg,
            },
          ]}
          value={workDate}
          onChangeText={setWorkDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={palette.textMuted}
          editable={!workingOutside.submitting}
        />
        <TextInput
          style={[
            styles.input,
            {
              color: palette.text,
              borderColor: palette.border,
              backgroundColor: palette.bg,
            },
          ]}
          value={address}
          onChangeText={setAddress}
          placeholder="Location / address (optional)"
          placeholderTextColor={palette.textMuted}
          editable={!workingOutside.submitting}
        />
        <TextInput
          style={[
            styles.input,
            styles.multiline,
            {
              color: palette.text,
              borderColor: palette.border,
              backgroundColor: palette.bg,
            },
          ]}
          value={description}
          onChangeText={setDescription}
          placeholder="Details (optional)"
          placeholderTextColor={palette.textMuted}
          multiline
          editable={!workingOutside.submitting}
        />

        {workingOutside.error ? (
          <Text style={styles.errorText} accessibilityRole="alert">
            {workingOutside.error}
          </Text>
        ) : null}
        {workingOutside.feedback ? (
          <Text style={styles.successText}>{workingOutside.feedback}</Text>
        ) : null}

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            workingOutside.submitting && styles.disabled,
            pressed && styles.pressed,
          ]}
          onPress={handleSubmit}
          disabled={workingOutside.submitting}
          accessibilityRole="button"
          accessibilityLabel="Submit outside request">
          {workingOutside.submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryButtonText}>Submit Request</Text>
          )}
        </Pressable>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            My Outside Work
          </Text>
          <Pressable
            onPress={workingOutside.refresh}
            disabled={workingOutside.loading}
            accessibilityRole="button"
            accessibilityLabel="Refresh working outside list">
            <Text style={[styles.linkText, { color: palette.accent }]}>
              Refresh
            </Text>
          </Pressable>
        </View>

        {workingOutside.loading && workingOutside.items.length === 0 ? (
          <View style={styles.centerPad}>
            <ActivityIndicator color={palette.accent} />
          </View>
        ) : workingOutside.items.length === 0 ? (
          <Text style={[styles.body, { color: palette.textMuted }]}>
            No working-outside records yet.
          </Text>
        ) : (
          workingOutside.items.map(item => (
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
                  {item.title}
                </Text>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: palette.iconCircle },
                  ]}>
                  <Text style={[styles.badgeText, { color: palette.accent }]}>
                    {STATUS_LABEL[item.workStatus] ?? item.workStatus}
                  </Text>
                </View>
              </View>
              <Text style={[styles.meta, { color: palette.textMuted }]}>
                Date: {item.fromDate || '—'}
                {item.address ? ` • ${item.address}` : ''}
              </Text>
            </View>
          ))
        )}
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
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  multiline: { minHeight: 64, textAlignVertical: 'top' },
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
    gap: 4,
  },
  itemTitle: { flex: 1, fontSize: 14, fontWeight: '700' },
  badge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  errorText: { color: '#DC2626', fontSize: 13 },
  successText: { color: '#15803D', fontSize: 13, fontWeight: '600' },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.8 },
});
