import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { displayName } from '../../../app.json';
import { AnnouncementsScreen } from '../announcements/Screen';
import { ApprovalsScreen } from '../approvals/Screen';
import { AttendanceScreen } from '../attendance/Screen';
import { useAttendance } from '../attendance/useAttendance';
import { AuthScreen } from '../auth/Screen';
import type { CurrentUserProfile } from '../auth/types';
import { useAuth } from '../auth/useAuth';
import { LeaveScreen } from '../leave/Screen';
import { useLeave } from '../leave/useLeave';
import { NotificationsScreen } from '../notifications/Screen';
import { WorkingOutsideScreen } from '../workingOutside/Screen';
import { useWorkingOutside } from '../workingOutside/useWorkingOutside';
import {
  BellIcon,
  CalendarIcon,
  CheckSquareIcon,
  ClockIcon,
  DoorIcon,
  FingerprintIcon,
  GraduationIcon,
  HomeIcon,
  MegaphoneIcon,
  PinIcon,
  ProfileIcon,
  SearchIcon,
  SignInGlyph,
} from './Icons';

const samakiLogo = require('../../assets/samaki-logo.png');

export type TabKey = 'home' | 'outside' | 'attendance' | 'leave' | 'profile';
type OverlayKey = 'announcements' | 'notifications' | 'approvals' | null;

interface QuickAccessItem {
  key: string;
  label: string;
  icon: (color: string) => React.ReactNode;
  targetTab?: TabKey;
  targetOverlay?: Exclude<OverlayKey, null>;
}

const QUICK_ACCESS_ITEMS: QuickAccessItem[] = [
  {
    key: 'outside',
    label: 'Working Outside',
    icon: color => <PinIcon color={color} size={22} />,
    targetTab: 'outside',
  },
  {
    key: 'leave',
    label: 'Ask Leave',
    icon: color => <CalendarIcon color={color} size={22} />,
    targetTab: 'leave',
  },
  {
    key: 'attendance',
    label: 'Attendance',
    icon: color => <FingerprintIcon color={color} size={22} />,
    targetTab: 'attendance',
  },
  {
    key: 'announcements',
    label: 'Announcements',
    icon: color => <MegaphoneIcon color={color} size={22} />,
    targetOverlay: 'announcements',
  },
  {
    key: 'approvals',
    label: 'Approvals',
    icon: color => <CheckSquareIcon color={color} size={22} />,
    targetOverlay: 'approvals',
  },
  {
    key: 'booking',
    label: 'Booking Room',
    icon: color => <DoorIcon color={color} size={22} />,
  },
  {
    key: 'training',
    label: 'Training',
    icon: color => <GraduationIcon color={color} size={22} />,
  },
];

const TAB_ITEMS: {
  key: TabKey;
  label: string;
  icon: (color: string) => React.ReactNode;
}[] = [
  { key: 'home', label: 'Home', icon: color => <HomeIcon color={color} /> },
  {
    key: 'outside',
    label: 'Outside',
    icon: color => <PinIcon color={color} />,
  },
  {
    key: 'attendance',
    label: 'Attendance',
    icon: color => <FingerprintIcon color={color} />,
  },
  {
    key: 'leave',
    label: 'Leave',
    icon: color => <CalendarIcon color={color} />,
  },
  {
    key: 'profile',
    label: 'Profile',
    icon: color => <ProfileIcon color={color} />,
  },
];

function formatTime(date: Date): string {
  const hours = date.getHours();
  const period = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${h12}:${mm}:${ss} ${period}`;
}

function formatDate(date: Date): string {
  const days = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function avatarInitials(profile: CurrentUserProfile | null): string | null {
  if (!profile) {
    return null;
  }
  const first = profile.employee?.firstName?.[0] ?? '';
  const last = profile.employee?.lastName?.[0] ?? '';
  const combined = `${first}${last}`.toUpperCase();
  if (combined) {
    return combined;
  }
  return profile.email?.[0]?.toUpperCase() ?? null;
}

export function HomeScreen({ isDarkMode }: { isDarkMode: boolean }) {
  const safeAreaInsets = useSafeAreaInsets();
  const auth = useAuth();
  const isSignedIn = auth.profile !== null;
  const employeeId = auth.profile?.employee?.id ?? null;
  const branchId = auth.profile?.employee?.branchId ?? null;

  const attendance = useAttendance(isSignedIn);
  const workingOutside = useWorkingOutside(isSignedIn, employeeId);
  const leave = useLeave(isSignedIn, employeeId);

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [overlay, setOverlay] = useState<OverlayKey>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const initials = useMemo(() => avatarInitials(auth.profile), [auth.profile]);
  const palette = isDarkMode ? darkPalette : lightPalette;

  const goToSignIn = () => {
    setOverlay(null);
    setNotice(null);
    setActiveTab('profile');
  };

  const todayRecord = attendance.state?.todayRecord ?? null;
  const isCheckedIn = Boolean(todayRecord?.clockIn && !todayRecord?.clockOut);
  const isCheckedOut = Boolean(todayRecord?.clockIn && todayRecord?.clockOut);

  const handleCheckInPress = () => {
    if (!isSignedIn) {
      goToSignIn();
      return;
    }
    setOverlay(null);
    setNotice(null);
    setActiveTab('attendance');
  };

  const handleQuickAccess = (item: QuickAccessItem) => {
    if (item.targetOverlay) {
      setNotice(null);
      setOverlay(item.targetOverlay);
      return;
    }
    if (item.targetTab) {
      setNotice(null);
      setOverlay(null);
      setActiveTab(item.targetTab);
      return;
    }
    setNotice(`${item.label} is planned for Phase 2.`);
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }]}>
      {/* Top Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: palette.headerBg,
            borderBottomColor: palette.border,
            paddingTop: safeAreaInsets.top + 8,
            paddingLeft: safeAreaInsets.left + 16,
            paddingRight: safeAreaInsets.right + 16,
          },
        ]}>
        <View style={styles.brandRow}>
          <View style={styles.logoCircle}>
            <Image
              source={samakiLogo}
              style={styles.headerLogo}
              resizeMode="contain"
              accessibilityLabel={`${displayName} logo`}
            />
          </View>
          <Text
            style={[styles.brandName, { color: palette.text }]}
            accessibilityRole="header">
            {displayName}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            style={styles.iconButton}
            onPress={() => setNotice('Search is not connected yet.')}
            accessibilityRole="button"
            accessibilityLabel="Search">
            <SearchIcon color={palette.textMuted} size={21} />
          </Pressable>
          <Pressable
            style={styles.iconButton}
            onPress={() => {
              setNotice(null);
              setOverlay('notifications');
            }}
            accessibilityRole="button"
            accessibilityLabel="Notifications">
            <BellIcon color={palette.textMuted} size={21} />
          </Pressable>
          <Pressable
            style={[
              styles.avatarButton,
              {
                backgroundColor: initials ? '#4F63D2' : palette.iconCircle,
              },
            ]}
            onPress={goToSignIn}
            accessibilityRole="button"
            accessibilityLabel="Open profile">
            {initials ? (
              <Text style={styles.avatarText}>{initials}</Text>
            ) : (
              <ProfileIcon color={palette.accent} size={18} />
            )}
          </Pressable>
        </View>
      </View>

      {/* Main Content */}
      {activeTab === 'profile' ? (
        <AuthScreen isDarkMode={isDarkMode} auth={auth} embedded />
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingLeft: safeAreaInsets.left + 16,
              paddingRight: safeAreaInsets.right + 16,
              paddingBottom: 24,
            },
          ]}
          showsVerticalScrollIndicator={false}>
          {overlay === 'announcements' ? (
            <AnnouncementsScreen
              palette={palette}
              isSignedIn={isSignedIn}
              branchId={branchId}
              onRequireSignIn={goToSignIn}
              onBack={() => setOverlay(null)}
            />
          ) : null}

          {overlay === 'notifications' ? (
            <NotificationsScreen
              palette={palette}
              isSignedIn={isSignedIn}
              onRequireSignIn={goToSignIn}
              onBack={() => setOverlay(null)}
            />
          ) : null}

          {overlay === 'approvals' ? (
            <ApprovalsScreen
              palette={palette}
              isSignedIn={isSignedIn}
              selfEmployeeId={employeeId}
              onRequireSignIn={goToSignIn}
              onBack={() => setOverlay(null)}
            />
          ) : null}

          {!overlay && activeTab === 'home' ? (
            <>
              {/* Hero Check-In Card */}
              <View style={styles.heroCard}>
                <View style={styles.heroLeft}>
                  <Text style={styles.heroTime}>{formatTime(now)}</Text>
                  <Text style={styles.heroDate}>{formatDate(now)}</Text>
                  <View style={styles.heroStatusRow}>
                    <ClockIcon color="rgba(255,255,255,0.9)" size={15} />
                    <Text style={styles.heroStatus}>
                      {!isSignedIn
                        ? 'Sign in to check in'
                        : isCheckedOut
                        ? 'Completed today'
                        : isCheckedIn
                        ? 'Checked in'
                        : 'Not checked in'}
                    </Text>
                  </View>
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.checkInButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={handleCheckInPress}
                  accessibilityRole="button"
                  accessibilityLabel={isCheckedIn ? 'Check Out' : 'Check In'}>
                  <SignInGlyph color="#3B4CC0" size={16} />
                  <Text style={styles.checkInText}>
                    {isCheckedIn ? 'Check Out' : 'Check In'}
                  </Text>
                </Pressable>
              </View>

              {notice ? (
                <View
                  style={[
                    styles.noticeBanner,
                    {
                      backgroundColor: palette.iconCircle,
                      borderColor: palette.border,
                    },
                  ]}>
                  <Text style={[styles.noticeText, { color: palette.text }]}>
                    {notice}
                  </Text>
                  <Pressable
                    onPress={() => setNotice(null)}
                    accessibilityRole="button"
                    accessibilityLabel="Dismiss notice">
                    <Text style={[styles.noticeDismiss, { color: palette.accent }]}>
                      OK
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              {/* Quick Access Card */}
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: palette.card,
                    borderColor: palette.border,
                  },
                ]}>
                <Text style={[styles.sectionTitle, { color: palette.text }]}>
                  Quick access
                </Text>

                <View style={styles.quickGrid}>
                  {QUICK_ACCESS_ITEMS.map(item => (
                    <Pressable
                      key={item.key}
                      style={({ pressed }) => [
                        styles.quickItem,
                        pressed && styles.pressed,
                      ]}
                      onPress={() => handleQuickAccess(item)}
                      accessibilityRole="button"
                      accessibilityLabel={item.label}>
                      <View
                        style={[
                          styles.quickCircle,
                          { backgroundColor: palette.iconCircle },
                        ]}>
                        {item.icon(palette.accent)}
                      </View>
                      <Text
                        style={[styles.quickLabel, { color: palette.textMuted }]}
                        numberOfLines={2}>
                        {item.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Recent Activity Card */}
              <View
                style={[
                  styles.card,
                  styles.activityCard,
                  {
                    backgroundColor: palette.card,
                    borderColor: palette.border,
                  },
                ]}>
                <Text style={[styles.sectionTitle, { color: palette.text }]}>
                  Recent Activity
                </Text>
                <View style={styles.emptyBox}>
                  <ClockIcon color={palette.textMuted} size={30} />
                  <Text style={[styles.emptyText, { color: palette.textMuted }]}>
                    No activity recorded yet
                  </Text>
                </View>
              </View>
            </>
          ) : null}

          {!overlay && activeTab === 'outside' ? (
            <WorkingOutsideScreen
              palette={palette}
              isSignedIn={isSignedIn}
              workingOutside={workingOutside}
              onRequireSignIn={goToSignIn}
            />
          ) : null}

          {!overlay && activeTab === 'attendance' ? (
            <AttendanceScreen
              palette={palette}
              isSignedIn={isSignedIn}
              attendance={attendance}
              onRequireSignIn={goToSignIn}
            />
          ) : null}

          {!overlay && activeTab === 'leave' ? (
            <LeaveScreen
              palette={palette}
              isSignedIn={isSignedIn}
              leave={leave}
              onRequireSignIn={goToSignIn}
            />
          ) : null}
        </ScrollView>
      )}

      {/* Bottom Tab Bar */}
      <View
        style={[
          styles.tabBarWrapper,
          {
            backgroundColor: palette.headerBg,
            borderTopColor: palette.border,
            paddingBottom: Math.max(safeAreaInsets.bottom, 8),
            paddingLeft: safeAreaInsets.left + 8,
            paddingRight: safeAreaInsets.right + 8,
          },
        ]}>
        {TAB_ITEMS.map(tab => {
          const isActive = activeTab === tab.key;
          const color = isActive ? palette.text : palette.textMuted;
          return (
            <Pressable
              key={tab.key}
              style={[
                styles.tabItem,
                isActive && { backgroundColor: palette.activeTabBg },
              ]}
              onPress={() => {
                setNotice(null);
                setOverlay(null);
                setActiveTab(tab.key);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}>
              {tab.icon(color)}
              <Text
                style={[
                  styles.tabLabel,
                  { color },
                  isActive && styles.tabLabelActive,
                ]}
                numberOfLines={1}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const lightPalette = {
  bg: '#F4F6FA',
  headerBg: '#FFFFFF',
  card: '#FFFFFF',
  border: '#E8ECF4',
  text: '#0F172A',
  textMuted: '#64748B',
  iconCircle: '#F1F4FB',
  accent: '#3B4CC0',
  activeTabBg: '#EEF2FA',
};

const darkPalette = {
  bg: '#0B1220',
  headerBg: '#0F172A',
  card: '#162033',
  border: '#25324A',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  iconCircle: '#1F2C44',
  accent: '#8FA2FF',
  activeTabBg: '#1E2A40',
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  headerLogo: {
    width: 26,
    height: 26,
  },
  brandName: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
    gap: 16,
  },
  heroCard: {
    backgroundColor: '#5B67E5',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#4F5BD5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 4,
  },
  heroLeft: {
    flex: 1,
    paddingRight: 12,
  },
  heroTime: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.3,
    fontVariant: ['tabular-nums'],
  },
  heroDate: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    marginTop: 4,
  },
  heroStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  heroStatus: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: 13,
    fontWeight: '600',
  },
  checkInButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkInText: {
    color: '#3B4CC0',
    fontSize: 14,
    fontWeight: '700',
  },
  noticeBanner: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
  },
  noticeDismiss: {
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 18,
  },
  quickItem: {
    width: '25%',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  quickCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickLabel: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 15,
  },
  activityCard: {
    minHeight: 180,
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  tabBody: {
    paddingTop: 8,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginTop: 16,
    backgroundColor: '#5B67E5',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  tabBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 20,
    gap: 3,
    marginHorizontal: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  tabLabelActive: {
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
});
