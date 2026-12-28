
import { useEffect, useState } from 'react';
import {
    View,
    Text,
    ActivityIndicator,
    Pressable,
    StyleSheet,
    ScrollView,
} from 'react-native';

import { getPost, Post } from '../api';

export default function PostViewScreen({ route, navigation }: any) {
    const id = route.params.id as number;

    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);

            try {
                const data = await getPost(id);

                if (!cancelled) {
                    setPost(data);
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

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#5B9B75" />
                <Text style={styles.hint}>Загрузка поста...</Text>
            </View>
        );
    }

    if (error || !post) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>
                    {error ?? 'Пост не найден'}
                </Text>

                <Pressable
                    style={styles.button}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.buttonText}>Назад</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.card}>
                <Text style={styles.title}>
                    {post.title}
                </Text>

                <Text style={styles.date}>
                    {new Date(post.created_at).toLocaleString('ru-RU')}
                </Text>

                <View style={styles.divider} />

                <Text style={styles.content}>
                    {post.content}
                </Text>

                <Pressable
                    style={styles.button}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.buttonText}>Назад</Text>
                </Pressable>
            </View>
        </ScrollView>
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
        flexGrow: 1,
        padding: 16,
        backgroundColor: '#EAF5EF',
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#426B55',
        shadowOpacity: 0.10,
        shadowRadius: 8,
        elevation: 3,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#315B42',
        marginBottom: 10,
    },
    date: {
        fontSize: 12,
        color: '#789684',
        marginBottom: 16,
    },
    divider: {
        height: 1,
        backgroundColor: '#DCEBE1',
        marginBottom: 16,
    },
    content: {
        fontSize: 16,
        lineHeight: 25,
        color: '#426B55',
    },
    hint: {
        marginTop: 12,
        fontSize: 16,
        color: '#789684',
    },
    error: {
        color: '#B54747',
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 16,
    },
    button: {
        backgroundColor: '#B7DEC5',
        borderRadius: 14,
        paddingHorizontal: 28,
        paddingVertical: 13,
        alignItems: 'center',
        alignSelf: 'flex-start',
        marginTop: 24,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#315B42',
    },
});
