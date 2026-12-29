import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColors, Palette, fonts, radius, spacing } from '../theme';
import { useAuthStore } from '../store/authStore';

type FocusedField = 'email' | 'password' | 'confirm' | null;

type Errors = {
  email?: string;
  password?: string;
  confirm?: string;
};

type Props = {
  navigation: any;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen({ navigation }: Props) {
  const colors = useColors();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const signUp = useAuthStore(s => s.signUp);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [focused, setFocused] = useState<FocusedField>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    const nextErrors: Errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Введите email';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Введите корректный email';
    }

    if (password.length < 6) {
      nextErrors.password = 'Пароль должен быть не короче 6 символов';
    }

    if (confirm !== password) {
      nextErrors.confirm = 'Пароли не совпадают';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    Keyboard.dismiss();
    setSubmitting(true);

    try {
      await signUp(trimmedEmail, password);
    } catch (error) {
      setSubmitting(false);
      Alert.alert(
        'Ошибка регистрации',
        error instanceof Error ? error.message : 'Не удалось зарегистрироваться'
      );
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
            <View style={styles.card}>
              <Text style={styles.title}>Регистрация</Text>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={[
                  styles.input,
                  focused === 'email' && styles.inputFocused,
                ]}
                value={email}
                onChangeText={value => {
                  setEmail(value);
                  clearErrors();
                }}
                onFocus={() => setFocused('email')}
                onBlur={() => setFocused(null)}
                placeholder="you@example.com"
                placeholderTextColor={colors.textSoft}
                selectionColor={colors.primary}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="emailAddress"
                autoComplete="email"
                returnKeyType="next"
                editable={!submitting}
              />
              {errors.email && <Text style={styles.error}>{errors.email}</Text>}

              <Text style={[styles.label, styles.labelSpaced]}>Пароль</Text>
              <View
                style={[
                  styles.passwordRow,
                  focused === 'password' && styles.inputFocused,
                ]}
              >
                <TextInput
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
                  editable={!submitting}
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
                <TextInput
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
                  editable={!submitting}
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

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Создать аккаунт"
                onPress={handleSubmit}
                disabled={submitting}
                style={({ pressed }) => [
                  styles.button,
                  submitting && styles.buttonDisabled,
                  pressed && !submitting && styles.buttonPressed,
                ]}
              >
                {submitting ? (
                  <ActivityIndicator color={colors.onPrimary} />
                ) : (
                  <Text style={styles.buttonText}>Создать аккаунт</Text>
                )}
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.goBack()}
              disabled={submitting}
              style={[styles.footerLink, submitting && styles.linkDisabled]}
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

const makeStyles = (colors: Palette) => StyleSheet.create({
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
  title: {
    marginBottom: spacing.lg,
    fontFamily: fonts.bold,
    fontSize: 24,
    color: colors.text,
  },
  card: {
    padding: 20,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    marginBottom: 6,
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textMuted,
  },
  labelSpaced: {
    marginTop: 14,
  },
  input: {
    minHeight: 46,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  passwordRow: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  passwordInput: {
    flex: 1,
    paddingLeft: spacing.md,
    paddingVertical: 10,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
  },
  eyeButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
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
    minHeight: 48,
    marginTop: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonPressed: {
    backgroundColor: colors.primaryPressed,
    transform: [{ scale: 0.99 }],
  },
  buttonText: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.onPrimary,
  },
  footerLink: {
    marginTop: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  linkDisabled: {
    opacity: 0.5,
  },
  footerText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textMuted,
  },
  footerTextStrong: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.primary,
  },
});
