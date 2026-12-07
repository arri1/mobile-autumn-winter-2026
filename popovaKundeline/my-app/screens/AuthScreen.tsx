import React, { useState } from 'react';
import {StyleSheet, Text, View, TextInput, Pressable, Alert, SafeAreaView, KeyboardAvoidingView, Platform} from 'react-native';

export default function AuthScreen() {
  // Переключатель режима: true = Вход, false = Регистрация
    const [isLogin, setIsLogin] = useState<boolean>(true);

    const [name, setName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');

    const handleSubmit = () => {
        if (!email.trim() || !password.trim() || (!isLogin && !name.trim())) {
        Alert.alert('Ошибка', 'Пожалуйста, заполните все поля');
        return;
        }

        if (isLogin) {
        Alert.alert('Успешный вход (заглушка)', `Добро пожаловать, ${email}!`);
        } else {
        Alert.alert('Регистрация завершена (заглушка)', `Аккаунт для ${name} (${email}) создан!`);
        }

    // Очищаем пароль после отправки
        setPassword('');
    };

    const toggleMode = () => {
        setIsLogin(!isLogin);
        setName('');
        setEmail('');
        setPassword('');
    };

    return (
        <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.innerContainer}
        >
            <Text style={styles.title}>{isLogin ? 'Вход в аккаунт' : 'Регистрация'}</Text>
            <Text style={styles.subtitle}>
            {isLogin ? 'Введите данные для продолжения' : 'Создайте новый профиль'}
            </Text>

            <View style={styles.form}>
            {/* Поле "Имя" показываем только при регистрации */}
            {!isLogin && (
                <View style={styles.inputGroup}>
                <Text style={styles.label}>Имя</Text>
                <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Введите ваше имя"
                    placeholderTextColor="#999"
                    autoCapitalize="words"
                />
                </View>
            )}

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="example@mail.ru"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Пароль</Text>
                <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Введите пароль"
                placeholderTextColor="#999"
                secureTextEntry
                />
            </View>

            <Pressable style={styles.button} onPress={handleSubmit}>
                <Text style={styles.buttonText}>
                {isLogin ? 'Войти' : 'Зарегистрироваться'}
                </Text>
            </Pressable>
            </View>

            <Pressable style={styles.switchButton} onPress={toggleMode}>
            <Text style={styles.switchText}>
                {isLogin ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
            </Text>
            </Pressable>
        </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    innerContainer: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#1a1a1a',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 15,
        color: '#666666',
        textAlign: 'center',
        marginBottom: 32,
    },
    form: {
        width: '100%',
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 15,
        fontWeight: '500',
        color: '#444444',
        marginBottom: 6,
    },
    input: {
        width: '100%',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
        color: '#1a1a1a',
        backgroundColor: '#f9f9f9',
    },
    button: {
        backgroundColor: '#0f7378',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 12,
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 17,
        fontWeight: '600',
    },
    switchButton: {
        marginTop: 24,
        alignItems: 'center',
    },
    switchText: {
        color: '#0f7378',
        fontSize: 15,
        fontWeight: '600',
    },
});
