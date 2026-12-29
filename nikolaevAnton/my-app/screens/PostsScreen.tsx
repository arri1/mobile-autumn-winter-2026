import { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { usePostsStore } from '../store/postsStore';

export default function PostsScreen() {
  const navigation = useNavigation<any>();
  const posts = usePostsStore((s) => s.posts);
  const loading = usePostsStore((s) => s.loading);
  const error = usePostsStore((s) => s.error);
  const fetchPosts = usePostsStore((s) => s.fetchPosts);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  if (loading && posts.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Pressable style={styles.btn} onPress={fetchPosts}>
          <Text style={styles.btnText}>Повторить</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={posts}
      keyExtractor={(p) => String(p.id)}
      contentContainerStyle={styles.list}
      ListEmptyComponent={<Text style={styles.empty}>Постов нет</Text>}
      refreshing={loading}
      onRefresh={fetchPosts}
      renderItem={({ item }) => (
        <Pressable
          style={styles.card}
          onPress={() => navigation.navigate('PostView', { id: item.id })}
        >
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.content}>{item.content}</Text>
          <Text style={styles.date}>{new Date(item.created_at).toLocaleString('ru-RU')}</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: '#f4f4f5', borderRadius: 12, padding: 14 },
  title: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
  content: { fontSize: 15, color: '#333' },
  date: { fontSize: 12, color: '#888', marginTop: 8 },
  error: { color: '#c00', marginBottom: 12, textAlign: 'center' },
  empty: { textAlign: 'center', color: '#888', marginTop: 40 },
  btn: { backgroundColor: '#111', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  btnText: { color: '#fff', fontWeight: '600' },
});