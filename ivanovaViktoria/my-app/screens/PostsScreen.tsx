import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
    View,
    Text,
    FlatList,
    ActivityIndicator,
    Pressable,
    StyleSheet,
} from 'react-native';

import { getPosts, Post } from '../api';

export default function PostsScreen({ navigation }: any) {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    async function load(showLoader = true) {
        if (showLoader) {
            setLoading(true);
        }

        setError(null);

        try {
            const data = await getPosts();
            setPosts(data);
        } catch (e) {
            setError(
                e instanceof Error
                    ? e.message
                    : 'Не удалось загрузить посты'
            );
        } finally {
            setLoading(false);
        }
    }

    async function refreshPosts() {
        setRefreshing(true);
        await load(false);
        setRefreshing(false);
    }

    useFocusEffect(
        useCallback(() => {
            load();
        }, [])
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#5B9B75" />
                <Text style={styles.hint}>Загрузка постов...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>{error}</Text>

                <Pressable style={styles.btn} onPress={() => load()}>
                    <Text style={styles.btnText}>Повторить</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <FlatList
            data={posts}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            refreshing={refreshing}
            onRefresh={refreshPosts}
            ListEmptyComponent={
                <Text style={styles.empty}>Постов нет</Text>
            }
            renderItem={({ item }) => (
                <Pressable
                    style={styles.card}
                    onPress={() =>
                        navigation.navigate('PostView', {
                            id: item.id,
                        })
                    }
                >
                    <Text style={styles.title}>{item.title}</Text>

                    <Text style={styles.content}>{item.content}</Text>

                    <Text style={styles.date}>
                        {new Date(item.created_at).toLocaleString('ru-RU')}
                    </Text>

                    <Text style={styles.openHint}>
                        Нажмите, чтобы открыть →
                    </Text>
                </Pressable>
            )}
        />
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
    hint: {
        marginTop: 12,
        fontSize: 16,
        color: '#789684',
    },
    list: {
        padding: 16,
        gap: 12,
        flexGrow: 1,
        backgroundColor: '#EAF5EF',
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 18,
        shadowColor: '#426B55',
        shadowOpacity: 0.10,
        shadowRadius: 8,
        elevation: 3,
    },
    title: {
        fontSize: 19,
        fontWeight: '700',
        color: '#315B42',
        marginBottom: 8,
    },
    content: {
        fontSize: 15,
        color: '#426B55',
        lineHeight: 22,
    },
    date: {
        fontSize: 12,
        color: '#789684',
        marginTop: 12,
    },
    openHint: {
        fontSize: 13,
        color: '#5B9B75',
        fontWeight: '600',
        marginTop: 12,
    },
    error: {
        color: '#B54747',
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 16,
    },
    empty: {
        textAlign: 'center',
        color: '#789684',
        fontSize: 17,
        marginTop: 40,
    },
    btn: {
        backgroundColor: '#B7DEC5',
        paddingHorizontal: 24,
        paddingVertical: 13,
        borderRadius: 14,
    },
    btnText: {
        color: '#315B42',
        fontSize: 16,
        fontWeight: '700',
    },
});
