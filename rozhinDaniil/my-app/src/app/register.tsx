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

type FocusedField = 'name' | 'username' | 'password' | 'confirm' | null;

type Errors = {
  name?: string;
  submit?: string;
  username?: string;
  password?: string;
  confirm?: string;
};



export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [focused, setFocused] = useState<FocusedField>(null);
  const [errors, setErrors] = useState<Errors>({});

  const register = useAuthStore(s => s.register);
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    if (busy) return;
    const nextErrors: Errors = {};

    if (name.trim().length < 2) {
      nextErrors.name = 'Введите имя (минимум 2 символа)';
    }
    if (password.length < 6) {
      nextErrors.password = 'Пароль должен быть не короче 6 символов';
    }
    if (confirm !== password) {
      nextErrors.confirm = 'Пароли не совпадают';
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
      await register(username, password, name);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Повторите попытку';
      setErrors({ submit: message });
      if (Platform.OS !== 'web') Alert.alert('Ошибка', message);
    } finally {
      setBusy(false);
    }
  }

  function clearErrors() {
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
            <Text style={styles.title}>Регистрация</Text>
            <Text style={styles.subtitle}>Учебный сервер · HTTP без шифрования. Используйте отдельный учебный пароль.</Text>

            <View style={styles.card}>
              <Text style={styles.label}>Имя</Text>
              <TextInput editable={!busy}
                style={[
                  styles.input,
                  focused === 'name' && styles.inputFocused,
                ]}
                value={name}
                onChangeText={value => {
                  setName(value);
                  clearErrors();
                }}
                onFocus={() => setFocused('name')}
                onBlur={() => setFocused(null)}
                placeholder="Ваше имя"
                placeholderTextColor={colors.textSoft}
                selectionColor={colors.primary}
                autoCapitalize="words"
                textContentType="name"
                autoComplete="name"
                returnKeyType="next"
              />
              {errors.name && <Text style={styles.error}>{errors.name}</Text>}

              <Text style={[styles.label, styles.labelSpaced]}>{'Электронная почта'}</Text>
              <TextInput editable={!busy}
                style={[
                  styles.input,
                  focused === 'username' && styles.inputFocused,
                ]}
                value={username}
                onChangeText={value => {
                  setUsername(value);
                  clearErrors();
                }}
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
                  onChangeText={value => {
                    setPassword(value);
                    clearErrors();
                  }}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                  placeholder="Минимум 6 символов"
                  placeholderTextColor={colors.textSoft}
                  selectionColor={colors.primary}
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry={!showPassword}
                  textContentType="newPassword"
                  autoComplete="new-password"
                  returnKeyType="next"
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

              <Text style={[styles.label, styles.labelSpaced]}>
                Повторите пароль
              </Text>
              <View
                style={[
                  styles.passwordRow,
                  focused === 'confirm' && styles.inputFocused,
                ]}
              >
                <TextInput editable={!busy}
                  style={styles.passwordInput}
                  value={confirm}
                  onChangeText={value => {
                    setConfirm(value);
                    clearErrors();
                  }}
                  onFocus={() => setFocused('confirm')}
                  onBlur={() => setFocused(null)}
                  placeholder="Ещё раз"
                  placeholderTextColor={colors.textSoft}
                  selectionColor={colors.primary}
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry={!showConfirm}
                  textContentType="newPassword"
                  autoComplete="new-password"
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    showConfirm ? 'Скрыть пароль' : 'Показать пароль'
                  }
                  hitSlop={8}
                  onPress={() => setShowConfirm(value => !value)}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textMuted}
                  />
                </Pressable>
              </View>
              {errors.confirm && (
                <Text style={styles.error}>{errors.confirm}</Text>
              )}

              {errors.submit && <Text accessibilityRole="alert" style={styles.error}>{errors.submit}</Text>}
              <Pressable
                disabled={busy}
                accessibilityRole="button"
                accessibilityLabel="Создать аккаунт"
                onPress={handleSubmit}
                style={({ pressed }) => [
                  styles.button,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.buttonText}>{busy ? 'Подождите…' : 'Создать аккаунт'}</Text>
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
              disabled={busy}
              style={styles.footerLink}
            >
              <Text style={styles.footerText}>Уже есть аккаунт? </Text>
              <Text style={styles.footerTextStrong}>Войти</Text>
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
