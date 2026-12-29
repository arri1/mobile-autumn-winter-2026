import { useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { authEnabled, localDemo, usesCourseHttp } from '../api';
import CampusScreen from '../components/CampusScreen';
import Icon from '../components/Icon';
import { useAuthStore } from '../store/authStore';
import { colors } from '../theme';
import { courseStyles } from './courseStyles';

export default function LoginScreen() {
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(localDemo ? 'demo@example.test' : '');
  const [password, setPassword] = useState(localDemo ? 'campus-demo' : '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);
  const passwordInput = useRef<TextInput>(null);
  const signingUp = mode === 'register';
  const canSubmit = authEnabled && !busy && Boolean(email.trim() && password);

  async function submit() {
    if (!canSubmit || pending.current) return;
    const address = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError('Введи почту в формате name@example.com.');
      return;
    }
    if (signingUp && password.length < 6) {
      setError('Пароль должен содержать хотя бы 6 символов.');
      return;
    }
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await (signingUp ? register : login)(address, password);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Попробуй ещё раз.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <CampusScreen>
        <View style={styles.panel}>
          <View style={styles.hero}>
            <View style={styles.symbol}><Icon name="campus" color={colors.mint} size={28} /></View>
            <Text accessibilityRole="header" style={styles.heroTitle}>Кампус СВФУ</Text>
            <Text style={styles.heroCopy}>Карты корпусов, аудитории и лента курса</Text>
          </View>
          <View style={styles.form}>
            <Text accessibilityRole="header" style={courseStyles.heading}>{signingUp ? 'Создать аккаунт' : 'Войти в кампус'}</Text>
            <View style={styles.field}>
              <Text style={courseStyles.label}>Электронная почта</Text>
              <TextInput accessibilityLabel="Электронная почта" value={email} onChangeText={setEmail}
                placeholder="name@example.com" placeholderTextColor={colors.muted} autoCapitalize="none"
                autoComplete="email" autoCorrect={false} keyboardType="email-address" editable={!busy}
                returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => passwordInput.current?.focus()}
                style={courseStyles.input} />
            </View>
            <View style={styles.field}>
              <Text style={courseStyles.label}>Пароль</Text>
              <TextInput key={mode} ref={passwordInput} accessibilityLabel="Пароль" value={password}
                onChangeText={setPassword} secureTextEntry autoCapitalize="none" editable={!busy}
                autoComplete={signingUp ? 'new-password' : 'current-password'} returnKeyType="go"
                onSubmitEditing={() => void submit()} style={courseStyles.input} />
            </View>
            {localDemo && <Text style={courseStyles.muted}>Локальный режим · Данные сбросятся при остановке сервера. Используй только тестовые пароли.</Text>}
            {!authEnabled && <Text style={courseStyles.muted}>Запусти npm start для локальной проверки или настрой адрес API по README.</Text>}
            {authEnabled && usesCourseHttp && <Text style={courseStyles.muted}>Учебный сервер использует HTTP. Используй отдельный учебный пароль.</Text>}
            {error ? <Text accessibilityRole="alert" style={courseStyles.error}>{error}</Text> : null}
            <Pressable accessibilityRole="button" disabled={!canSubmit} accessibilityState={{ disabled: !canSubmit, busy }}
              onPress={() => void submit()} style={({ pressed }) => [courseStyles.button, (!canSubmit || pressed) && courseStyles.dimmed]}>
              {busy && <ActivityIndicator color={colors.paper} />}
              <Text style={courseStyles.buttonText}>{signingUp ? 'Зарегистрироваться' : 'Войти'}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => {
              setMode(signingUp ? 'login' : 'register');
              if (localDemo) setEmail(signingUp ? 'demo@example.test' : '');
              setPassword(localDemo && signingUp ? 'campus-demo' : '');
              setError('');
            }}>
              <Text style={courseStyles.link}>{signingUp ? 'Уже есть аккаунт? Войти' : 'Создать аккаунт'}</Text>
            </Pressable>
          </View>
        </View>
      </CampusScreen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  panel: { maxWidth: 500, width: '100%', alignSelf: 'center', marginTop: 16, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  hero: { padding: 26, gap: 8, backgroundColor: colors.forest },
  symbol: { width: 48, height: 48, borderWidth: 1, borderColor: colors.green, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  heroTitle: { color: colors.paper, fontSize: 36, letterSpacing: -1.2, fontWeight: '800' },
  heroCopy: { color: colors.lightText, fontSize: 15, lineHeight: 22 },
  form: { padding: 24, gap: 16 },
  field: { gap: 6 },
});
