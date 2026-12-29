import { useState } from 'react';
import { View, Text, Alert, StyleSheet, Pressable } from 'react-native';
import { usePostsStore } from '../store/postsStore';
import { isMine } from '../api';

export default function PostViewScreen({ route, navigation }: any) {
    const id = route.params.id as number;
    const post = usePostsStore((s) => s.posts.find((p) => p.id === id));
    const removePost = usePostsStore((s) => s.removePost);
    const [deleting, setDeleting] = useState(false);

    function onPressDelete() {
        Alert.alert('Delete post?', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: onDelete },
        ]);
    }

    async function onDelete() {
        if (!post || deleting) return;
        setDeleting(true);
        try {
            await removePost(post.id);
            navigation.goBack();
        } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : 'Failed to delete');
            setDeleting(false);
        }
    }

    if (!post) {
        return (
            <View style={styles.center}>
                <Text>Post not found</Text>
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
                        <Text style={styles.btnText}>Edit</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.btnDanger, deleting && styles.btnDisabled]}
                        onPress={onPressDelete}
                        disabled={deleting}
                    >
                        <Text style={styles.btnText}>{deleting ? 'Deleting…' : 'Delete'}</Text>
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