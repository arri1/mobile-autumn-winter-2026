import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { getPost, deletePost, isMine, Post } from '../api';

export default function PostViewScreen({ route, navigation }: any) {
  const id = route.params.id as number;

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        setLoading(true);
        setError(null);
        try {
          const data = await getPost(id);
          if (!cancelled) setPost(data);
        } catch (e) {
          if (!cancelled) {
            setError(e instanceof Error ? e.message : 'Ошибка');
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [id])
  );

  function onPressDelete() {
    if (!post || deleting) return;
    Alert.alert('Удалить пост?', 'Точно удалить?', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => onDelete(post.id) },
    ]);
  }

  async function onDelete(postId: number) {
    if (deleting) return;
    setDeleting(true);
    try {
      await deletePost(postId);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось удалить');
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2f95dc" />
      </View>
    );
  }

  if (error || !post) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Ошибка: {error ?? 'Пост не найден'}</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.body}>{post.content}</Text>
      <Text style={styles.meta}>ID: #{post.id}</Text>
      <Text style={styles.meta}>Создан: {post.created_at}</Text>
      <Text style={styles.meta}>Обновлён: {post.updated_at}</Text>

      {isMine(post) && (
        <View style={styles.actions}>
          <Pressable
            style={[styles.btn, deleting && styles.btnDisabled]}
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
            <Text style={styles.btnText}>
              {deleting ? 'Удаление…' : 'Удалить'}
            </Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 24,
  },
  container: { padding: 24, backgroundColor: '#fff', flexGrow: 1 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12, color: '#222' },
  body: { fontSize: 16, lineHeight: 24, color: '#444', marginBottom: 20 },
  meta: { fontSize: 12, color: '#999', marginBottom: 4 },
  actions: { gap: 12, marginTop: 24 },
  btn: {
    backgroundColor: '#3498db',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  btnDanger: {
    backgroundColor: '#b00020',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  error: { color: '#c00', fontSize: 16, textAlign: 'center' },
});