import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { login, register, me } from '../api/auth';

type Mode = 'login' | 'register';
type User = { id: number; email: string; created_at: string };

export default function AuthTab() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = await SecureStore.getItemAsync('auth_token');
        if (token) {
          const u = await me(token);
          setUser(u);
        }
      } catch {
        await SecureStore.deleteItemAsync('auth_token');
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Ошибка', 'Заполни email и пароль');
      return;
    }

    setLoading(true);
    try {
      const result = mode === 'login'
        ? await login(email.trim(), password)
        : await register(email.trim(), password);

      await SecureStore.setItemAsync('auth_token', result.token);
      setUser(result.user);
    } catch (e: any) {
      Alert.alert('Ошибка', e.message || 'Что-то пошло не так');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('auth_token');
    setUser(null);
  };

  if (checking) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (user) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Вы вошли</Text>
        <Text style={styles.info}>id: {user.id}</Text>
        <Text style={styles.info}>email: {user.email}</Text>
        <Text style={styles.info}>создан: {user.created_at}</Text>
        <Pressable style={styles.submit} onPress={logout}>
          <Text style={styles.submitText}>Выйти</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.switcher}>
          <Pressable
            style={[styles.switchBtn, mode === 'login' && styles.switchBtnActive]}
            onPress={() => setMode('login')}
            disabled={loading}
          >
            <Text style={[styles.switchText, mode === 'login' && styles.switchTextActive]}>
              Вход
            </Text>
          </Pressable>
          <Pressable
            style={[styles.switchBtn, mode === 'register' && styles.switchBtnActive]}
            onPress={() => setMode('register')}
            disabled={loading}
          >
            <Text style={[styles.switchText, mode === 'register' && styles.switchTextActive]}>
              Регистрация
            </Text>
          </Pressable>
        </View>

        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />

        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Пароль"
          secureTextEntry
          editable={!loading}
        />

        <Pressable style={styles.submit} onPress={submit} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>
              {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#fff' },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  info: { fontSize: 16, marginBottom: 6, color: '#333' },
  switcher: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: '#eee',
    borderRadius: 12,
    padding: 4,
  },
  switchBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  switchBtnActive: { backgroundColor: '#111' },
  switchText: { fontSize: 15, fontWeight: '600', color: '#555' },
  switchTextActive: { color: '#fff' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  submit: {
    backgroundColor: '#111',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    minHeight: 50,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});