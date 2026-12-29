import { useState } from 'react';
import { View, Text, Pressable, Alert, StyleSheet } from 'react-native';
import { usePostsStore } from '../store/postsStore';
import { isMine } from '../api';

export default function PostViewScreen({ route, navigation }: any) {
  const id = route.params.id as number;
  const post = usePostsStore((s) => s.posts.find((p) => p.id === id));
  const removePost = usePostsStore((s) => s.removePost);
  const [deleting, setDeleting] = useState(false);

  if (!post) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Пост не найден</Text>
        <Pressable style={styles.btn} onPress={() => navigation.goBack()}>
          <Text style={styles.btnText}>Назад</Text>
        </Pressable>
      </View>
    );
  }

  function onPressDelete() {
    Alert.alert('Удалить пост?', 'Точно удалить?', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: onDelete },
    ]);
  }

  async function onDelete() {
    if (deleting) return;
    setDeleting(true);
    try {
      await removePost(id);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось удалить');
      setDeleting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.date}>{new Date(post.created_at).toLocaleString('ru-RU')}</Text>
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
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  date: { fontSize: 12, color: '#888' },
  content: { fontSize: 16, lineHeight: 24 },
  error: { color: '#c00', marginBottom: 12, textAlign: 'center' },
  actions: { gap: 12, marginTop: 24 },
  btn: { backgroundColor: '#111', padding: 14, borderRadius: 12, alignItems: 'center' },
  btnDanger: { backgroundColor: '#b00020', padding: 14, borderRadius: 12, alignItems: 'center' },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: '#fff', fontWeight: '600' },
});