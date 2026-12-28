import { useAuthStore } from '../store/authStore';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Alert,
  Platform,
  ScrollView,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, shadows, spacing } from '../theme';

type FocusedField = 'username' | 'password' | null;

type Errors = {
  submit?: string;
  username?: string;
  password?: string;
};



export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<FocusedField>(null);
  const [errors, setErrors] = useState<Errors>({});

  const login = useAuthStore(s => s.login);
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    if (busy) return;
    const nextErrors: Errors = {};

    
    if (!password) {
      nextErrors.password = 'Введите пароль';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username.trim())) {
      nextErrors.username = 'Введите корректную почту';
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    Keyboard.dismiss();
    setBusy(true);
    try {
      await login(username, password);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Повторите попытку';
      setErrors({ submit: message });
      if (Platform.OS !== 'web') Alert.alert('Ошибка', message);
    } finally {
      setBusy(false);
    }
  }

  function handleUsernameChange(value: string) {
    setUsername(value);
    setErrors({});
  }

  function handlePasswordChange(value: string) {
    setPassword(value);
    setErrors({});
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Text style={styles.brand}>my-app</Text>
            <Text style={styles.title}>Вход</Text>
            <Text style={styles.subtitle}>Учебный сервер · HTTP без шифрования. Используйте отдельный учебный пароль.</Text>

            <View style={styles.card}>
              <Text style={styles.label}>{'Электронная почта'}</Text>
              <TextInput editable={!busy}
                style={[
                  styles.input,
                  focused === 'username' && styles.inputFocused,
                ]}
                value={username}
                onChangeText={handleUsernameChange}
                onFocus={() => setFocused('username')}
                onBlur={() => setFocused(null)}
                placeholder={'name@example.com'}
                keyboardType={'email-address'}
                placeholderTextColor={colors.textSoft}
                selectionColor={colors.primary}
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="emailAddress"
                autoComplete="email"
                returnKeyType="next"
              />
              {errors.username && (
                <Text style={styles.error}>{errors.username}</Text>
              )}

              <Text style={[styles.label, styles.labelSpaced]}>Пароль</Text>
              <View
                style={[
                  styles.passwordRow,
                  focused === 'password' && styles.inputFocused,
                ]}
              >
                <TextInput editable={!busy}
                  style={styles.passwordInput}
                  value={password}
                  onChangeText={handlePasswordChange}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                  placeholder="Введите пароль"
                  placeholderTextColor={colors.textSoft}
                  selectionColor={colors.primary}
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry={!showPassword}
                  textContentType="password"
                  autoComplete="current-password"
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword ? 'Скрыть пароль' : 'Показать пароль'
                  }
                  hitSlop={8}
                  onPress={() => setShowPassword(value => !value)}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textMuted}
                  />
                </Pressable>
              </View>
              {errors.password && (
                <Text style={styles.error}>{errors.password}</Text>
              )}

              {errors.submit && <Text accessibilityRole="alert" style={styles.error}>{errors.submit}</Text>}
              <Pressable
                disabled={busy}
                accessibilityRole="button"
                accessibilityLabel="Войти"
                onPress={handleSubmit}
                style={({ pressed }) => [
                  styles.button,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.buttonText}>{busy ? 'Подождите…' : 'Войти'}</Text>
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/register')}
              disabled={busy}
              style={styles.footerLink}
            >
              <Text style={styles.footerText}>Нет аккаунта? </Text>
              <Text style={styles.footerTextStrong}>Зарегистрироваться</Text>
            </Pressable>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  content: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
  },
  brand: {
    fontWeight: '800',
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: colors.text,
  },
  title: {
    marginTop: spacing.xl,
    fontWeight: '700',
    fontSize: 26,
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.xs,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textMuted,
  },
  card: {
    marginTop: spacing.xl,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  label: {
    marginBottom: spacing.sm,
    fontWeight: '600',
    fontSize: 13,
    color: colors.textMuted,
  },
  labelSpaced: {
    marginTop: spacing.lg,
  },
  input: {
    minHeight: 50,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    outlineWidth: 0,
  },
  inputFocused: {
    borderColor: colors.primary,
  },
  passwordRow: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  passwordInput: {
    flex: 1,
    paddingLeft: spacing.lg,
    paddingVertical: spacing.md,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    outlineWidth: 0,
  },
  eyeButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    marginTop: 6,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.danger,
  },
  button: {
    minHeight: 50,
    marginTop: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    ...shadows.floating,
  },
  buttonPressed: {
    backgroundColor: colors.primaryPressed,
    transform: [{ scale: 0.99 }],
  },
  buttonText: {
    fontWeight: '600',
    fontSize: 15,
    color: colors.white,
  },
  footerLink: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  footerText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textMuted,
  },
  footerTextStrong: {
    fontWeight: '600',
    fontSize: 14,
    color: colors.primary,
  },
  skipButton: {
    alignSelf: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  skipText: {
    fontWeight: '600',
    fontSize: 13,
    color: colors.textMuted,
  },
});
