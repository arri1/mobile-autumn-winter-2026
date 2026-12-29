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
    SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/authStore';
import { AuthStackParamList } from '../../App';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

type Errors = {
    email?: string;
    password?: string;
    confirm?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen({ navigation }: Props) {
    const signUp = useAuthStore((s) => s.register);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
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
        if (Object.keys(nextErrors).length > 0) return;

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

    return (
        <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>Регистрация</Text>
            <Text style={styles.subtitle}>Создайте новый аккаунт</Text>

            <View style={styles.form}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                style={styles.input}
                value={email}
                onChangeText={(val) => { setEmail(val); setErrors({}); }}
                placeholder="you@example.com"
                placeholderTextColor="#999"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                editable={!submitting}
                />
                {errors.email && <Text style={styles.error}>{errors.email}</Text>}

                <Text style={[styles.label, styles.labelSpaced]}>Пароль</Text>
                <View style={styles.passwordRow}>
                <TextInput
                    style={styles.passwordInput}
                    value={password}
                    onChangeText={(val) => { setPassword(val); setErrors({}); }}
                    placeholder="Минимум 6 символов"
                    placeholderTextColor="#999"
                    autoCapitalize="none"
                    autoCorrect={false}
                    secureTextEntry={!showPassword}
                    editable={!submitting}
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                    <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color="#666"
                    />
                </Pressable>
                </View>
                {errors.password && <Text style={styles.error}>{errors.password}</Text>}

                <Text style={[styles.label, styles.labelSpaced]}>Повторите пароль</Text>
                <View style={styles.passwordRow}>
                <TextInput
                    style={styles.passwordInput}
                    value={confirm}
                    onChangeText={(val) => { setConfirm(val); setErrors({}); }}
                    placeholder="Ещё раз"
                    placeholderTextColor="#999"
                    autoCapitalize="none"
                    autoCorrect={false}
                    secureTextEntry={!showConfirm}
                    onSubmitEditing={handleSubmit}
                    editable={!submitting}
                />
                <Pressable onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeButton}>
                    <Ionicons
                    name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color="#666"
                    />
                </Pressable>
                </View>
                {errors.confirm && <Text style={styles.error}>{errors.confirm}</Text>}

                <Pressable
                style={[styles.button, submitting && styles.buttonDisabled]}
                onPress={handleSubmit}
                disabled={submitting}
                >
                {submitting ? (
                    <ActivityIndicator color="#ffffff" />
                ) : (
                    <Text style={styles.buttonText}>Создать аккаунт</Text>
                )}
                </Pressable>
            </View>

            <Pressable
                onPress={() => navigation.goBack()}
                disabled={submitting}
                style={styles.footerLink}
            >
                <Text style={styles.footerText}>Уже есть аккаунт? </Text>
                <Text style={styles.footerTextStrong}>Войти</Text>
            </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#ffffff' },
    flex: { flex: 1 },
    scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24 },
    title: { fontSize: 32, fontWeight: '700', color: '#1a1a1a', textAlign: 'center', marginBottom: 8 },
    subtitle: { fontSize: 16, color: '#666666', textAlign: 'center', marginBottom: 32 },
    form: { width: '100%' },
    label: { fontSize: 16, fontWeight: '500', color: '#444444', marginBottom: 8 },
    labelSpaced: { marginTop: 16 },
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
    passwordRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 10,
        backgroundColor: '#f9f9f9',
    },
    passwordInput: {
        flex: 1,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
        color: '#1a1a1a',
    },
    eyeButton: { paddingHorizontal: 12 },
    error: { marginTop: 6, fontSize: 13, color: '#d9534f' },
    button: {
        backgroundColor: '#0f7378',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 28,
    },
    buttonDisabled: { opacity: 0.6 },
    buttonText: { color: '#ffffff', fontSize: 18, fontWeight: '600' },
    footerLink: { marginTop: 24, flexDirection: 'row', justifyContent: 'center' },
    footerText: { fontSize: 15, color: '#666666' },
    footerTextStrong: { fontSize: 15, fontWeight: '600', color: '#0f7378' },
});
