import { useEffect, useState } from 'react';
import { View, Text, Pressable, Alert, StyleSheet, ActivityIndicator } from 'react-native';
import { getPost, deletePost, isMine, Post } from '../api';

export default function PostViewScreen({ route, navigation }: any) {
    const id = route.params.id as number;
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                setPost(await getPost(id));
            } catch (e) {
                Alert.alert('Ошибка', 'Не удалось загрузить пост');
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    function onPressDelete() {
        Alert.alert('Удалить пост?', 'Точно удалить?', [
            { text: 'Отмена', style: 'cancel' },
            { text: 'Удалить', style: 'destructive', onPress: onDelete },
        ]);
    }

    async function onDelete() {
        if (deleting || !post) return;
        setDeleting(true);
        try {
            await deletePost(post.id);
            navigation.goBack();
        } catch (e) {
            Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось удалить');
            setDeleting(false);
        }
    }

    if (loading || !post) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{post.title}</Text>
            <Text style={styles.content}>{post.content}</Text>
            {isMine(post) && (
                <View style={styles.actions}>
                    <Pressable
                        style={styles.btn}
                        onPress={() => navigation.navigate('EditPost', { id: post.id })}
                        disabled={deleting}
                    >
                        <Text style={styles.btnText}>Изменить</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.btnDanger, deleting && styles.btnDisabled]}
                        onPress={onPressDelete}
                        disabled={deleting}
                    >
                        <Text style={styles.btnText}>{deleting ? 'Удаление…' : 'Удалить'}</Text>
                    </Pressable>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    container: { flex: 1, padding: 16, backgroundColor: '#fff' },
    title: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
    content: { fontSize: 16, lineHeight: 22 },
    actions: { gap: 12, marginTop: 24 },
    btn: { backgroundColor: '#111', padding: 14, borderRadius: 12, alignItems: 'center' },
    btnDanger: { backgroundColor: '#b00020', padding: 14, borderRadius: 12, alignItems: 'center' },
    btnDisabled: { opacity: 0.4 },
    btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});