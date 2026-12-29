import { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    Alert,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import { getPost, updatePost } from '../api';

export default function EditPostScreen({ route, navigation }: any) {
    const id = route.params.id as number;

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);

            try {
                const post = await getPost(id);

                if (!cancelled) {
                    setTitle(post.title);
                    setContent(post.content);
                }
            } catch (e) {
                if (!cancelled) {
                    setError(
                        e instanceof Error
                            ? e.message
                            : 'Не удалось загрузить пост'
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        load();

        return () => {
            cancelled = true;
        };
    }, [id]);

    const canSave =
        title.trim() !== '' &&
        content.trim() !== '' &&
        !saving;

    async function onSave() {
        if (!canSave) return;

        setSaving(true);

        try {
            await updatePost(id, title.trim(), content.trim());

            Alert.alert('Готово', 'Пост обновлён');

            navigation.goBack();
        } catch (e) {
            Alert.alert(
                'Ошибка',
                e instanceof Error
                    ? e.message
                    : 'Не удалось сохранить'
            );
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#5B9B75" />
                <Text style={styles.hint}>Загрузка поста...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>{error}</Text>

                <Pressable
                    style={styles.btn}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.btnText}>Назад</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <TextInput
                style={styles.input}
                placeholder="Заголовок (оставь фамилию)"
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
                style={[styles.btn, !canSave && styles.btnDisabled]}
                onPress={onSave}
                disabled={!canSave}
            >
                <Text style={styles.btnText}>
                    {saving ? 'Сохранение…' : 'Сохранить'}
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: '#EAF5EF',
    },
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
    hint: {
        marginTop: 12,
        color: '#789684',
        fontSize: 16,
    },
    error: {
        color: '#B54747',
        marginBottom: 12,
        textAlign: 'center',
    },
});
