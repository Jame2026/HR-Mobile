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
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from './api';
import type { NotificationItem } from './types';

interface NotificationsScreenProps {
  palette: ThemePalette;
  isSignedIn: boolean;
  onRequireSignIn: () => void;
  onBack: () => void;
}

export function NotificationsScreen({
  palette,
  isSignedIn,
  onRequireSignIn,
  onBack,
}: NotificationsScreenProps) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
      const list = await fetchNotifications(controller.signal);
      setItems(list);
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'aborted') {
        return;
      }
      setError(
        err instanceof Error ? err.message : 'Unable to load notifications.',
      );
    } finally {
      abortRef.current = null;
      setLoading(false);
    }
  }, [isSignedIn]);

  useEffect(() => {
    load();
    return () => abortRef.current?.abort();
  }, [load]);

  const handleMarkOne = async (id: string) => {
    try {
      await markNotificationRead(id);
      setItems(prev =>
        prev.map(item => (item.id === id ? { ...item, isRead: true } : item)),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to mark as read.',
      );
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsRead();
      setItems(prev => prev.map(item => ({ ...item, isRead: true })));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to mark all as read.',
      );
    }
  };

  const unreadCount = items.filter(i => !i.isRead).length;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.card, borderColor: palette.border },
      ]}>
      <View style={styles.rowBetween}>
        <Text style={[styles.title, { color: palette.text }]}>
          Notifications
        </Text>
        <View style={styles.actions}>
          {unreadCount > 0 ? (
            <Pressable onPress={handleMarkAll} accessibilityRole="button">
              <Text style={[styles.linkText, { color: palette.accent }]}>
                Mark all read
              </Text>
            </Pressable>
          ) : null}
          <Pressable onPress={onBack} accessibilityRole="button">
            <Text style={[styles.linkText, { color: palette.textMuted }]}>
              Back
            </Text>
          </Pressable>
        </View>
      </View>

      {!isSignedIn ? (
        <>
          <Text style={[styles.body, { color: palette.textMuted }]}>
            Sign in to view your notifications.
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
          {loading && items.length === 0 ? (
            <View style={styles.centerPad}>
              <ActivityIndicator color={palette.accent} />
            </View>
          ) : items.length === 0 ? (
            <Text style={[styles.body, { color: palette.textMuted }]}>
              You&apos;re all caught up — no notifications yet.
            </Text>
          ) : (
            items.map(item => (
              <Pressable
                key={item.id}
                onPress={() => {
                  if (!item.isRead) {
                    handleMarkOne(item.id);
                  }
                }}
                style={[
                  styles.itemRow,
                  {
                    borderColor: palette.border,
                    backgroundColor: item.isRead
                      ? palette.bg
                      : palette.iconCircle,
                  },
                ]}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.itemTitle, { color: palette.text }]}>
                    {item.title}
                  </Text>
                  {!item.isRead ? <View style={styles.unreadDot} /> : null}
                </View>
                {item.message ? (
                  <Text style={[styles.body, { color: palette.textMuted }]}>
                    {item.message}
                  </Text>
                ) : null}
              </Pressable>
            ))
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
  actions: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  title: { fontSize: 19, fontWeight: '700' },
  body: { fontSize: 14, lineHeight: 20 },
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
  itemRow: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 4 },
  itemTitle: { flex: 1, fontSize: 14, fontWeight: '700' },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#5B67E5',
  },
  errorText: { color: '#DC2626', fontSize: 13 },
  pressed: { opacity: 0.8 },
});
