import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuthStore } from '../store/authStore';

type AuthMode = 'login' | 'register';

export function AuthScreen() {
  const signIn = useAuthStore((state) => state.login);
  const signUp = useAuthStore((state) => state.register);
  const restoreError = useAuthStore((state) => state.restoreError);
  const retryRestore = useAuthStore((state) => state.retryRestore);
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Введи корректный адрес электронной почты.');
      return;
    }
    if (!password) {
      setError('Введи пароль.');
      return;
    }
    if (mode === 'register' && password.length < 6) {
      setError('Пароль должен содержать не менее 6 символов.');
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setError('Пароли не совпадают.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      if (mode === 'login') await signIn(normalizedEmail, password);
      else await signUp(normalizedEmail, password);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не удалось выполнить запрос. Попробуй ещё раз.');
    } finally {
      setBusy(false);
    }
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError(null);
    setPassword('');
    setConfirmPassword('');
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
        <View style={styles.brandMark}><Text style={styles.brandMarkText}>M</Text></View>
        <Text style={styles.eyebrow}>МОБИЛЬНАЯ РАЗРАБОТКА</Text>
        <Text style={styles.title}>{mode === 'login' ? 'С возвращением' : 'Создать аккаунт'}</Text>
        <Text style={styles.subtitle}>
          {mode === 'login' ? 'Войди, чтобы продолжить работу с приложением.' : 'Зарегистрируйся, чтобы начать работу.'}
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Электронная почта</Text>
          <TextInput
            accessibilityLabel="Электронная почта"
            autoCapitalize="none"
            autoComplete="email"
            editable={!busy}
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="name@example.com"
            placeholderTextColor="#8a908a"
            returnKeyType="next"
            style={styles.input}
            textContentType="emailAddress"
            value={email}
          />

          <Text style={styles.label}>Пароль</Text>
          <TextInput
            accessibilityLabel="Пароль"
            autoCapitalize="none"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            editable={!busy}
            onChangeText={setPassword}
            onSubmitEditing={() => void submit()}
            placeholder={mode === 'register' ? 'Не менее 6 символов' : 'Пароль'}
            placeholderTextColor="#8a908a"
            returnKeyType={mode === 'register' ? 'next' : 'done'}
            secureTextEntry
            style={styles.input}
            textContentType={mode === 'login' ? 'password' : 'newPassword'}
            value={password}
          />

          {mode === 'register' ? (
            <>
              <Text style={styles.label}>Повтори пароль</Text>
              <TextInput
                accessibilityLabel="Повтор пароля"
                autoCapitalize="none"
                editable={!busy}
                onChangeText={setConfirmPassword}
                onSubmitEditing={() => void submit()}
                placeholder="Повтори пароль"
                placeholderTextColor="#8a908a"
                returnKeyType="done"
                secureTextEntry
                style={styles.input}
                textContentType="newPassword"
                value={confirmPassword}
              />
            </>
          ) : null}

          {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => void submit()}
            style={({ pressed }) => [styles.submitButton, (pressed || busy) && styles.pressed]}
          >
            {busy ? <ActivityIndicator color="#fffefa" /> : <Text style={styles.submitButtonText}>{mode === 'login' ? 'Войти' : 'Зарегистрироваться'}</Text>}
          </Pressable>
        </View>

        <View style={styles.switchRow}>
          <Text style={styles.switchText}>{mode === 'login' ? 'Нет аккаунта?' : 'Уже зарегистрирован?'}</Text>
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => switchMode(mode === 'login' ? 'register' : 'login')}>
            <Text style={styles.switchAction}>{mode === 'login' ? 'Регистрация' : 'Войти'}</Text>
          </Pressable>
        </View>

        {restoreError ? (
          <View style={styles.restoreNotice}>
            <Text style={styles.restoreText}>Не удалось проверить сохранённую сессию: {restoreError}</Text>
            <Pressable accessibilityRole="button" onPress={retryRestore}>
              <Text style={styles.restoreAction}>Повторить проверку</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.warning}>
          <Text style={styles.warningTitle}>Учебная демонстрация</Text>
          <Text style={styles.warningText}>
            Сервер использует HTTP без шифрования. Не вводи реальные или повторно используемые пароли.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#f7f5ee' },
  screen: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 26, paddingVertical: 28 },
  brandMark: { width: 50, height: 50, borderRadius: 17, backgroundColor: '#176b57', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  brandMarkText: { color: '#fffefa', fontSize: 26, fontWeight: '800' },
  eyebrow: { color: '#176b57', fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginBottom: 9 },
  title: { color: '#202b26', fontSize: 29, fontWeight: '800', marginBottom: 8 },
  subtitle: { color: '#68716b', fontSize: 15, lineHeight: 22, marginBottom: 25 },
  form: { gap: 9 },
  label: { color: '#404a44', fontSize: 13, fontWeight: '700', marginTop: 7 },
  input: { minHeight: 52, borderRadius: 15, borderWidth: 1, borderColor: '#e2dfd4', backgroundColor: '#fffefa', color: '#202b26', fontSize: 16, paddingHorizontal: 15 },
  error: { color: '#a13e35', fontSize: 14, lineHeight: 20, marginTop: 5 },
  submitButton: { minHeight: 54, borderRadius: 17, backgroundColor: '#176b57', alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  submitButtonText: { color: '#fffefa', fontSize: 16, fontWeight: '700' },
  pressed: { opacity: 0.75 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 20 },
  switchText: { color: '#68716b', fontSize: 14 },
  switchAction: { color: '#176b57', fontSize: 14, fontWeight: '700' },
  restoreNotice: { borderRadius: 14, backgroundColor: '#fffefa', borderWidth: 1, borderColor: '#e2dfd4', padding: 14, marginTop: 18 },
  restoreText: { color: '#68716b', fontSize: 13, lineHeight: 19, marginBottom: 8 },
  restoreAction: { color: '#176b57', fontSize: 13, fontWeight: '700' },
  warning: { borderRadius: 14, backgroundColor: '#fff3df', padding: 14, marginTop: 22 },
  warningTitle: { color: '#76552a', fontSize: 13, fontWeight: '800', marginBottom: 5 },
  warningText: { color: '#76552a', fontSize: 12, lineHeight: 18 },
});