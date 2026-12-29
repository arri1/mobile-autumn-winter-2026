import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from "react-native";
import { useState } from "react";
import { useAuthStore } from "../src/store/authStore";
import { useAppTheme } from "../theme/useAppTheme";

export default function AuthScreen() {
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const theme = useAppTheme();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Ошибка", "Заполни email и пароль");
      return;
    }

    if (!isLogin && password.length < 6) {
      Alert.alert("Ошибка", "Пароль должен быть не короче 6 символов");
      return;
    }

    setIsLoading(true);

    try {
      if (isLogin) {
        await login(email.trim(), password);
      } else {
        await register(email.trim(), password);
      }

      setEmail("");
      setPassword("");
    } catch (error: any) {
      Alert.alert("Ошибка", error.message || "Не удалось связаться с сервером");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin((prev) => !prev);
    setPassword("");
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <Text style={[styles.title, { color: theme.text }]}>
          {isLogin ? "Вход" : "Регистрация"}
        </Text>

        <TextInput
          style={[
            styles.input,
            {
              borderColor: theme.border,
              backgroundColor: theme.card,
              color: theme.text,
            },
          ]}
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor={theme.muted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TextInput
          style={[
            styles.input,
            {
              borderColor: theme.border,
              backgroundColor: theme.card,
              color: theme.text,
            },
          ]}
          value={password}
          onChangeText={setPassword}
          placeholder={isLogin ? "Пароль" : "Придумай пароль (от 6 символов)"}
          placeholderTextColor={theme.muted}
          secureTextEntry
        />

        <Pressable
          style={[
            styles.button,
            { backgroundColor: theme.btnBg },
            isLoading && styles.buttonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          <Text style={[styles.buttonText, { color: theme.btnText }]}>
            {isLoading
              ? "Загрузка..."
              : isLogin
                ? "Войти"
                : "Зарегистрироваться"}
          </Text>
        </Pressable>

        <Pressable style={styles.linkButton} onPress={toggleMode}>
          <Text style={[styles.linkText, { color: theme.subtext }]}>
            {isLogin
              ? "Нет аккаунта? Зарегистрироваться"
              : "Уже есть аккаунт? Войти"}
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
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 24 },
  input: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  button: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: { fontWeight: "600", fontSize: 16 },
  linkButton: {
    marginTop: 20,
    padding: 8,
  },
  linkText: {
    fontSize: 15,
    fontWeight: "500",
  },
});
