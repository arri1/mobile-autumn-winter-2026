
import { useState } from 'react';
import {
    View,
    Text,
    Pressable,
    TextInput,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';

export default function WelcomeScreen({navigation}: any) {
    const [name, setName] = useState('');

    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={styles.container}>
                <View style={styles.card}>
                    <Text style={styles.title}>
                        Добро пожаловать!
                    </Text>

                    <Text style={styles.subtitle}>
                        Мобильная разработка
                    </Text>

                    <Text style={styles.label}>
                        Как тебя зовут?
                    </Text>

                    <TextInput
                        style={styles.input}
                        value={name}
                        onChangeText={setName}
                        placeholder="Введите имя"
                        autoCapitalize="words"
                    />

                    <Text style={styles.hello}>
                        {name.trim()
                            ? `Привет, ${name.trim()}!`
                            : 'Привет!'}
                    </Text>

                    <Pressable
                        style={styles.button}
                        onPress={() => navigation.navigate('Counter')}
                    >
                        <Text style={styles.buttonText}>
                            Начать
                        </Text>
                    </Pressable>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    container: {
        flex: 1,
        backgroundColor: '#EAF5EF',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
    },
    card: {
        width: '100%',
        maxWidth: 350,
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 30,
        alignItems: 'center',
        shadowColor: '#426B55',
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 4,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#315B42',
        textAlign: 'center',
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 16,
        color: '#789684',
        marginBottom: 25,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#426B55',
        marginBottom: 10,
        alignSelf: 'flex-start',
    },
    input: {
        width: '100%',
        borderWidth: 1,
        borderColor: '#B7DEC5',
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
        color: '#315B42',
        backgroundColor: '#F7FBF8',
        marginBottom: 18,
    },
    hello: {
        fontSize: 22,
        fontWeight: '700',
        color: '#5B9B75',
        marginBottom: 25,
    },
    button: {
        backgroundColor: '#B7DEC5',
        borderRadius: 14,
        paddingHorizontal: 32,
        paddingVertical: 14,
    },
    buttonText: {
        fontSize: 17,
        fontWeight: '700',
        color: '#315B42',
    },
});
