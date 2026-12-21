import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { loginUser, registerUser } from '../src/api';
import { useAuth } from '../src/context/AuthContext';

type RootTabParamList = {
  Home: undefined;
  Labs: undefined;
  Counter: undefined;
  Timer: undefined;
  Posts: undefined;
  Login: undefined;
};

export default function AuthScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const { signIn } = useAuth();
  const [isLogin, setIsLogin] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Ошибка', 'Заполни email и пароль');
      return;
    }

    if (!isLogin && password.length < 6) {
      Alert.alert('Ошибка', 'Пароль должен быть не короче 6 символов');
      return;
    }

    setIsLoading(true);

    try {
      const response = isLogin
        ? await loginUser(email.trim(), password)
        : await registerUser(email.trim(), password);
      await signIn(response.token, response.user);

      setEmail('');
      setPassword('');

      Alert.alert(
        'Успешно',
        isLogin
          ? `Добро пожаловать, ${response.user.email}!`
          : `Аккаунт ${response.user.email} создан!`,
        [{ text: 'ОК', onPress: () => navigation.navigate('Home') }]
      );
    } catch (error: any) {
      Alert.alert('Ошибка', error.message || 'Не удалось связаться с сервером');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin((prev) => !prev);
    setPassword('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <Text style={styles.title}>{isLogin ? 'Вход' : 'Регистрация'}</Text>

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
          placeholder={isLogin ? 'Пароль' : 'Придумай пароль (от 6 символов)'}
          secureTextEntry
        />

        <Pressable
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading
              ? 'Загрузка...'
              : isLogin
                ? 'Войти'
                : 'Зарегистрироваться'}
          </Text>
        </Pressable>

        <Pressable style={styles.linkButton} onPress={toggleMode}>
          <Text style={styles.linkText}>
            {isLogin
              ? 'Нет аккаунта? Зарегистрироваться'
              : 'Уже есть аккаунт? Войти'}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 24 },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  button: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: '#111',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#666',
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  linkButton: {
    marginTop: 20,
    padding: 8,
  },
  linkText: {
    color: '#666',
    fontSize: 15,
    fontWeight: '500',
  },
});
