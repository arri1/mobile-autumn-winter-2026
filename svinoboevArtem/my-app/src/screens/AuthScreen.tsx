import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Button } from '../components';
import { useAuthStore } from '../store/authStore';
import { colors } from '../theme';

// Вход и регистрация на одном экране. Спека: SPECS/lab-auth-store.md
export default function AuthScreen() {
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const canSubmit = email.trim() !== '' && password !== '' && !busy;

  async function submit() {
    if (!canSubmit) return;
    setBusy(true);
    try {
      // дальше никуда не перехожу: появится token и App сам покажет вкладки
      if (isRegister) await register(email.trim(), password);
      else await login(email.trim(), password);
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не получилось');
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <Text style={styles.title}>{isRegister ? 'Регистрация' : 'Вход'}</Text>

        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor={colors.disabled}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          editable={!busy}
        />
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder={isRegister ? 'Пароль, минимум 6 символов' : 'Пароль'}
          placeholderTextColor={colors.disabled}
          autoCapitalize="none"
          secureTextEntry
          editable={!busy}
        />

        <Button
          title={busy ? 'Подожди…' : isRegister ? 'Зарегистрироваться' : 'Войти'}
          disabled={!canSubmit}
          onPress={submit}
        />
        <Button
          title={isRegister ? 'Уже есть аккаунт' : 'Создать аккаунт'}
          variant="secondary"
          disabled={busy}
          onPress={() => setIsRegister((v) => !v)}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontSize: 28, fontWeight: '700', color: colors.text, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
});
