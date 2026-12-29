import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    Alert,
    StyleSheet,
} from 'react-native';

import { createPost } from '../api';

export default function CreatePostScreen() {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [sending, setSending] = useState(false);

    const canSend =
        title.trim() !== '' &&
        content.trim() !== '' &&
        !sending;

    async function onSubmit() {
        if (!canSend) return;

        setSending(true);

        try {
            await createPost(title.trim(), content.trim());

            setTitle('');
            setContent('');

            Alert.alert('Готово', 'Пост опубликован');
        } catch (e) {
            Alert.alert(
                'Ошибка',
                e instanceof Error
                    ? e.message
                    : 'Не удалось отправить'
            );
        } finally {
            setSending(false);
        }
    }

    return (
        <View style={styles.container}>
            <TextInput
                style={styles.input}
                placeholder="Заголовок (начни с фамилии)"
                value={title}
                onChangeText={setTitle}
            />

            <TextInput
                style={[styles.input, styles.multiline]}
                placeholder="Текст поста"
                value={content}
                onChangeText={setContent}
                multiline
            />

            <Pressable
                style={[styles.btn, !canSend && styles.btnDisabled]}
                onPress={onSubmit}
                disabled={!canSend}
            >
                <Text style={styles.btnText}>
                    {sending ? 'Отправка…' : 'Опубликовать'}
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        gap: 12,
        backgroundColor: '#EAF5EF',
    },
    input: {
        borderWidth: 1,
        borderColor: '#B7DEC5',
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#FFFFFF',
        color: '#315B42',
    },
    multiline: {
        minHeight: 120,
        textAlignVertical: 'top',
    },
    btn: {
        backgroundColor: '#315B42',
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    btnDisabled: {
        opacity: 0.4,
    },
    btnText: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 16,
    },
});
