import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { usePostsStore } from '../store/postsStore';

export default function EditPostScreen({ route, navigation }: any) {
    const id = route.params.id as number;
    const post = usePostsStore((s) => s.posts.find((p) => p.id === id));
    const editPost = usePostsStore((s) => s.editPost);

    const [title, setTitle] = useState(post?.title ?? '');
    const [content, setContent] = useState(post?.content ?? '');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (post) {
            setTitle(post.title);
            setContent(post.content);
        }
    }, [post]);

    const canSave = title.trim() !== '' && content.trim() !== '' && !saving;

    async function onSave() {
        if (!canSave) return;
        setSaving(true);
        try {
            await editPost(id, title.trim(), content.trim());
            Alert.alert('Done', 'Post updated');
            navigation.goBack();
        } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : 'Failed to save');
        } finally {
            setSaving(false);
        }
    }

    if (!post) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <TextInput
                style={styles.input}
                placeholder="Title (keep your last name)"
                value={title}
                onChangeText={setTitle}
            />
            <TextInput
                style={[styles.input, styles.multiline]}
                placeholder="Post text"
                value={content}
                onChangeText={setContent}
                multiline
            />
            <Pressable
                style={[styles.btn, !canSave && styles.btnDisabled]}
                onPress={onSave}
                disabled={!canSave}
            >
                <Text style={styles.btnText}>{saving ? 'Saving…' : 'Save'}</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    container: { flex: 1, padding: 16, gap: 12, backgroundColor: '#fff' },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, fontSize: 16 },
    multiline: { minHeight: 120, textAlignVertical: 'top' },
    btn: { backgroundColor: '#111', padding: 14, borderRadius: 12, alignItems: 'center' },
    btnDisabled: { opacity: 0.4 },
    btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});