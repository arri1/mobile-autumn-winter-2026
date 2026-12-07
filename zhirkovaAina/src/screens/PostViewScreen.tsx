import { useCallback, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { getPost, deletePost, Post } from '../api';

export default function PostViewScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const id = route.params.id as number;

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      async function load() {
        setLoading(true);
        setError(null);
        try {
          const data = await getPost(id);
          if (!cancelled) setPost(data);
        } catch (e) {
          if (!cancelled) setError(e instanceof Error ? e.message : 'Не удалось загрузить');
        } finally {
          if (!cancelled) setLoading(false);
        }
      }

      load();

      return () => {
        cancelled = true; 
      };
    }, [id])
  );

  function confirmDelete() {
    Alert.alert('Удалить пост?', 'Действие необратимо', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await deletePost(id);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось удалить');
          } finally {
            setDeleting(false);
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !post) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error ?? 'Пост не найден'}</Text>
        <Pressable style={styles.btn} onPress={() => navigation.goBack()}>
          <Text style={styles.btnText}>Назад</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.date}>
        {new Date(post.created_at).toLocaleString('ru-RU')}
      </Text>
      <Text style={styles.content}>{post.content}</Text>

      <View style={styles.actions}>
        <Pressable
          style={[styles.btn, styles.secondaryBtn]}
          onPress={() => navigation.navigate('PostForm', { post })}
        >
          <Text style={styles.secondaryBtnText}>Редактировать</Text>
        </Pressable>
        <Pressable
          style={[styles.btn, styles.dangerBtn, deleting && styles.btnDisabled]}
          onPress={confirmDelete}
          disabled={deleting}
        >
          {deleting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Удалить</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  date: { fontSize: 12, color: '#888' },
  content: { fontSize: 16, lineHeight: 24 },
  error: { color: '#c00', marginBottom: 12, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  btn: {
    backgroundColor: '#111',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtn: { backgroundColor: '#e5e5e5' },
  secondaryBtnText: { color: '#111', fontWeight: '600' },
  dangerBtn: { backgroundColor: '#c00' },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontWeight: '600' },
});