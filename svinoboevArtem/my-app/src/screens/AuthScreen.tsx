import { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../store/authStore';
import { makeStyles, space, type } from '../theme';
import { Banner, Button, Screen, SegmentedControl, TextField } from '../ui';

// Вход и регистрация на одном экране. Спека: SPECS/lab-auth-store.md
export default function AuthScreen() {
  const styles = useStyles();
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRegister = mode === 'register';

  async function submit() {
    if (!email.includes('@')) {
      setError('Проверь email, в нём нет @');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      // дальше никуда не перехожу: появится token, и App сам покажет вкладки
      if (isRegister) await register(email.trim(), password);
      else await login(email.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не получилось');
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.flex}>
      <Screen>
        <View style={styles.form}>
          <Text style={styles.title}>Лабы</Text>
          <SegmentedControl
            label="Вход или регистрация"
            value={mode}
            onChange={(next) => {
              setMode(next);
              setError(null);
            }}
            isDisabled={busy}
            options={[
              { value: 'login', label: 'Вход' },
              { value: 'register', label: 'Регистрация' },
            ]}
          />
          {error !== null && <Banner title={error} />}
          <TextField
            label="Email"
            value={email}
            onChange={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            editable={!busy}
          />
          <TextField
            label="Пароль"
            value={password}
            onChange={setPassword}
            description={isRegister ? 'Минимум 6 символов' : undefined}
            autoCapitalize="none"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            secureTextEntry
            returnKeyType="go"
            onSubmitEditing={submit}
            editable={!busy}
          />
          <Button
            label={isRegister ? 'Зарегистрироваться' : 'Войти'}
            isDisabled={email.trim() === '' || password === ''}
            isLoading={busy}
            onPress={submit}
          />
        </View>
      </Screen>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((c) => ({
  flex: { flex: 1, backgroundColor: c.body },
  form: { flex: 1, justifyContent: 'center', gap: space.lg },
  title: { ...type.title, color: c.text },
}));
