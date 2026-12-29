import { useState } from 'react';
import { View, Text, TextInput, Pressable, Alert, StyleSheet } from 'react-native';
import { usePostsStore } from '../store/postsStore';

export default function CreatePostScreen({ navigation }: any) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [sending, setSending] = useState(false);
    const addPost = usePostsStore((s) => s.addPost);

    const canSend = title.trim() !== '' && content.trim() !== '' && !sending;

    async function onSubmit() {
        if (!canSend) return;
        setSending(true);
        try {
            await addPost(title.trim(), content.trim());
            setTitle('');
            setContent('');
            Alert.alert('Done', 'Post published');
            navigation.goBack();
        } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : 'Failed to send');
        } finally {
            setSending(false);
        }
    }

    return (
        <View style={styles.container}>
            <TextInput
                style={styles.input}
                placeholder="Title (start with your last name)"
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
                style={[styles.btn, !canSend && styles.btnDisabled]}
                onPress={onSubmit}
                disabled={!canSend}
            >
                <Text style={styles.btnText}>{sending ? 'Sending…' : 'Publish'}</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, gap: 12, backgroundColor: '#fff' },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, fontSize: 16 },
    multiline: { minHeight: 120, textAlignVertical: 'top' },
    btn: { backgroundColor: '#111', padding: 14, borderRadius: 12, alignItems: 'center' },
    btnDisabled: { opacity: 0.4 },
    btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});