import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { displayName } from '../../../app.json';
import { API_BASE_URL } from '../../config/api';
import type { CurrentUserProfile } from './types';
import { useAuth } from './useAuth';

const samakiLogo = require('../../assets/samaki-logo.png');

function formatEmployeeName(profile: CurrentUserProfile): string {
  const emp = profile.employee;
  if (!emp) {
    return profile.email ?? 'Signed-in user';
  }
  const fullName = [emp.firstName, emp.lastName].filter(Boolean).join(' ').trim();
  return fullName || profile.email || 'Employee';
}

interface AuthScreenProps {
  isDarkMode: boolean;
  auth?: ReturnType<typeof useAuth>;
  embedded?: boolean;
}

export function AuthScreen({
  isDarkMode,
  auth: externalAuth,
  embedded = false,
}: AuthScreenProps) {
  const safeAreaInsets = useSafeAreaInsets();
  const internalAuth = useAuth();
  const {
    status,
    profile,
    error,
    isRefreshingProfile,
    signIn,
    refreshProfile,
    signOut,
  } = externalAuth ?? internalAuth;

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const isBusy = status === 'signing_in' || status === 'loading_profile';
  const isSignedIn = status === 'signed_in' || (status === 'loading_profile' && profile !== null);

  const surfaceStyle = isDarkMode ? styles.surfaceDark : styles.surfaceLight;
  const cardStyle = isDarkMode ? styles.cardDark : styles.cardLight;
  const textPrimaryStyle = isDarkMode ? styles.textLight : styles.textDark;
  const textSecondaryStyle = isDarkMode
    ? styles.textMutedDark
    : styles.textMutedLight;
  const inputStyle = isDarkMode ? styles.inputDark : styles.inputLight;

  const handleSubmit = () => {
    signIn(identifier, password);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, surfaceStyle]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: embedded ? 20 : safeAreaInsets.top + 24,
            paddingBottom: embedded ? 24 : safeAreaInsets.bottom + 24,
            paddingLeft: safeAreaInsets.left + 20,
            paddingRight: safeAreaInsets.right + 20,
          },
        ]}
        keyboardShouldPersistTaps="handled">
        {embedded ? null : (
          <>
            <Image
              source={samakiLogo}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel={`${displayName} logo`}
            />
            <Text
              style={[styles.title, textPrimaryStyle]}
              accessibilityRole="header">
              {displayName}
            </Text>
          </>
        )}

        {isSignedIn && profile ? (
          <View style={[styles.card, cardStyle]}>
            <Text style={[styles.cardHeading, textPrimaryStyle]}>
              {formatEmployeeName(profile)}
            </Text>
            <Text style={[styles.metaText, textSecondaryStyle]}>
              Role: {profile.role}
            </Text>
            {profile.email ? (
              <Text style={[styles.metaText, textSecondaryStyle]}>
                Email: {profile.email}
              </Text>
            ) : null}
            {profile.employee?.employeeCode ? (
              <Text style={[styles.metaText, textSecondaryStyle]}>
                Code: {profile.employee.employeeCode}
              </Text>
            ) : null}
            {profile.employee?.department ? (
              <Text style={[styles.metaText, textSecondaryStyle]}>
                Department: {profile.employee.department}
              </Text>
            ) : null}
            {profile.employee?.position ? (
              <Text style={[styles.metaText, textSecondaryStyle]}>
                Position: {profile.employee.position}
              </Text>
            ) : null}

            {error ? (
              <Text style={styles.errorText} accessibilityRole="alert">
                {error}
              </Text>
            ) : null}

            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                (isRefreshingProfile || isBusy) && styles.buttonDisabled,
                pressed && styles.buttonPressed,
              ]}
              onPress={refreshProfile}
              disabled={isRefreshingProfile || isBusy}
              accessibilityRole="button"
              accessibilityLabel="Refresh profile">
              {isRefreshingProfile || status === 'loading_profile' ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Refresh profile</Text>
              )}
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={signOut}
              accessibilityRole="button"
              accessibilityLabel="Sign out">
              <Text style={[styles.secondaryButtonText, textPrimaryStyle]}>
                Sign out
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.card, cardStyle]}>
            <Text style={[styles.label, textSecondaryStyle]}>
              Email or phone number
            </Text>
            <TextInput
              style={[styles.input, inputStyle]}
              value={identifier}
              onChangeText={setIdentifier}
              placeholder="name@company.com"
              placeholderTextColor={isDarkMode ? '#64748B' : '#94A3B8'}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              editable={!isBusy}
              returnKeyType="next"
              accessibilityLabel="Email or phone number"
            />

            <Text style={[styles.label, textSecondaryStyle]}>Password</Text>
            <TextInput
              style={[styles.input, inputStyle]}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter password"
              placeholderTextColor={isDarkMode ? '#64748B' : '#94A3B8'}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isBusy}
              returnKeyType="go"
              onSubmitEditing={handleSubmit}
              accessibilityLabel="Password"
            />

            {error ? (
              <Text style={styles.errorText} accessibilityRole="alert">
                {error}
              </Text>
            ) : null}

            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                isBusy && styles.buttonDisabled,
                pressed && styles.buttonPressed,
              ]}
              onPress={handleSubmit}
              disabled={isBusy}
              accessibilityRole="button"
              accessibilityLabel="Sign in">
              {isBusy ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Sign in</Text>
              )}
            </Pressable>
          </View>
        )}

        {__DEV__ ? (
          <Text style={[styles.envHint, textSecondaryStyle]}>
            API: {API_BASE_URL}
          </Text>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  surfaceLight: {
    backgroundColor: '#F8FAFC',
  },
  surfaceDark: {
    backgroundColor: '#0F172A',
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 112,
    height: 112,
    marginBottom: 12,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: 0.4,
    marginBottom: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  cardDark: {
    backgroundColor: '#1E293B',
    borderColor: '#334155',
  },
  cardHeading: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  metaText: {
    fontSize: 15,
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 14,
  },
  inputLight: {
    backgroundColor: '#F8FAFC',
    borderColor: '#CBD5E1',
    color: '#0F172A',
  },
  inputDark: {
    backgroundColor: '#0F172A',
    borderColor: '#475569',
    color: '#F8FAFC',
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#0B74DE',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  secondaryButton: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  textDark: {
    color: '#0F172A',
  },
  textLight: {
    color: '#F8FAFC',
  },
  textMutedLight: {
    color: '#475569',
  },
  textMutedDark: {
    color: '#94A3B8',
  },
  envHint: {
    marginTop: 16,
    fontSize: 12,
    textAlign: 'center',
  },
});
