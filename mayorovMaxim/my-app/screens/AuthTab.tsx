import { useState } from 'react';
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
} from 'react-native';

type Mode = 'login' | 'register';

export default function AuthTab() {
  const [mode, setMode] = useState<Mode>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(''); // только для register

  const submit = () => {
    if (!email.trim() || !password) {
      Alert.alert('Ошибка', 'Заполни email и пароль');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      Alert.alert('Ошибка', 'Введи имя');
      return;
    }

    // Заглушка: реального запроса нет
    if (mode === 'login') {
      Alert.alert('Login (заглушка)', `email: ${email}\npassword: ${'*'.repeat(password.length)}`);
    } else {
      Alert.alert('Register (заглушка)', `name: ${name}\nemail: ${email}`);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        {/* Переключатель Login / Register */}
        <View style={styles.switcher}>
          <Pressable
            style={[styles.switchBtn, mode === 'login' && styles.switchBtnActive]}
            onPress={() => setMode('login')}
          >
            <Text style={[styles.switchText, mode === 'login' && styles.switchTextActive]}>
              Вход
            </Text>
          </Pressable>
          <Pressable
            style={[styles.switchBtn, mode === 'register' && styles.switchBtnActive]}
            onPress={() => setMode('register')}
          >
            <Text style={[styles.switchText, mode === 'register' && styles.switchTextActive]}>
              Регистрация
            </Text>
          </Pressable>
        </View>

        {mode === 'register' && (
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Имя"
            autoCapitalize="words"
          />
        )}

        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Пароль"
          secureTextEntry
        />

        <Pressable style={styles.submit} onPress={submit}>
          <Text style={styles.submitText}>
            {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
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
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});