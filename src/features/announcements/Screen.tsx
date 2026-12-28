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
  acknowledgeAnnouncement,
  fetchAcknowledgedAnnouncementIds,
  fetchAnnouncements,
} from './api';
import type { AnnouncementItem } from './types';

interface AnnouncementsScreenProps {
  palette: ThemePalette;
  isSignedIn: boolean;
  branchId: string | null;
  onRequireSignIn: () => void;
  onBack: () => void;
}

export function AnnouncementsScreen({
  palette,
  isSignedIn,
  branchId,
  onRequireSignIn,
  onBack,
}: AnnouncementsScreenProps) {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [ackedIds, setAckedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    if (!isSignedIn || !branchId) {
      setItems([]);
      setAckedIds(new Set());
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const [list, acks] = await Promise.all([
        fetchAnnouncements(branchId, controller.signal),
        fetchAcknowledgedAnnouncementIds(controller.signal).catch(() => []),
      ]);
      setItems(list);
      setAckedIds(new Set(acks));
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'aborted') {
        return;
      }
      setError(
        err instanceof Error ? err.message : 'Unable to load announcements.',
      );
    } finally {
      abortRef.current = null;
      setLoading(false);
    }
  }, [branchId, isSignedIn]);

  useEffect(() => {
    load();
    return () => abortRef.current?.abort();
  }, [load]);

  const handleAck = async (id: string) => {
    try {
      await acknowledgeAnnouncement(id);
      setAckedIds(prev => new Set(prev).add(id));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to acknowledge announcement.',
      );
    }
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.card, borderColor: palette.border },
      ]}>
      <View style={styles.rowBetween}>
        <Text style={[styles.title, { color: palette.text }]}>
          Announcements
        </Text>
        <Pressable onPress={onBack} accessibilityRole="button">
          <Text style={[styles.linkText, { color: palette.accent }]}>Back</Text>
        </Pressable>
      </View>

      {!isSignedIn ? (
        <>
          <Text style={[styles.body, { color: palette.textMuted }]}>
            Sign in to read company announcements.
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
      ) : !branchId ? (
        <Text style={[styles.body, { color: palette.textMuted }]}>
          Your profile does not have a branch assigned, so announcements cannot
          be loaded yet.
        </Text>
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
              No announcements right now.
            </Text>
          ) : (
            items.map(item => {
              const acknowledged = ackedIds.has(item.id);
              return (
                <View
                  key={item.id}
                  style={[
                    styles.itemRow,
                    { borderColor: palette.border, backgroundColor: palette.bg },
                  ]}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.itemTitle, { color: palette.text }]}>
                      {item.pinned ? '📌 ' : ''}
                      {item.title}
                    </Text>
                    {item.priority === 'urgent' ? (
                      <Text style={styles.urgentBadge}>URGENT</Text>
                    ) : null}
                  </View>
                  <Text style={[styles.meta, { color: palette.textMuted }]}>
                    {item.category}
                    {item.authorName ? ` • ${item.authorName}` : ''}
                  </Text>
                  {item.content ? (
                    <Text style={[styles.body, { color: palette.text }]}>
                      {item.content}
                    </Text>
                  ) : null}
                  {!acknowledged ? (
                    <Pressable
                      style={styles.ackButton}
                      onPress={() => handleAck(item.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Acknowledge ${item.title}`}>
                      <Text style={styles.ackText}>Acknowledge</Text>
                    </Pressable>
                  ) : (
                    <Text style={styles.ackedText}>Acknowledged</Text>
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
  itemTitle: { flex: 1, fontSize: 14, fontWeight: '700' },
  urgentBadge: {
    color: '#DC2626',
    fontSize: 10,
    fontWeight: '800',
  },
  ackButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#5B67E5',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  ackText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  ackedText: { color: '#15803D', fontSize: 12, fontWeight: '600' },
  errorText: { color: '#DC2626', fontSize: 13 },
  pressed: { opacity: 0.8 },
});
