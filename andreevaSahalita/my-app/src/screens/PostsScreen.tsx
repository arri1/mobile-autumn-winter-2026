import { useCallback, useState } from 'react';
import { View, FlatList, Text, Pressable, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getPosts, Post } from '../api';

export default function PostsScreen({ navigation }: any) {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getPosts();
            setPosts(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    return (
        <View style={styles.container}>
            <Pressable style={styles.createBtn} onPress={() => navigation.navigate('CreatePost')}>
                <Text style={styles.createBtnText}>+ Новый пост</Text>
            </Pressable>
            <FlatList
                data={posts}
                keyExtractor={item => String(item.id)}
                onRefresh={load}
                refreshing={loading}
                renderItem={({ item }) => (
                    <Pressable
                        style={styles.card}
                        onPress={() => navigation.navigate('PostView', { id: item.id })}
                    >
                        <Text style={styles.title}>{item.title}</Text>
                        <Text numberOfLines={2}>{item.content}</Text>
                    </Pressable>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 12, backgroundColor: '#fff' },
    createBtn: {
        backgroundColor: '#111',
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 12,
    },
    createBtnText: { color: '#fff', fontWeight: '600' },
    card: {
        padding: 12,
        borderWidth: 1,
        borderColor: '#eee',
        borderRadius: 10,
        marginBottom: 8,
    },
    title: { fontWeight: '600', marginBottom: 4 },
});