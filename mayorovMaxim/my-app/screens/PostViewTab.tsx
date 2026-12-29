import { View, Text, StyleSheet } from 'react-native';
import { usePostsStore } from '../store/postsStore';

export default function PostViewTab({ route }: any) {
  const id = route.params.id as number;
  const post = usePostsStore((s) => s.posts.find((p) => p.id === id));

  if (!post) {
    return (
      <View style={styles.center}>
        <Text>Пост не найден</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.date}>{new Date(post.created_at).toLocaleString('ru-RU')}</Text>
      <Text style={styles.content}>{post.content}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  date: { fontSize: 12, color: '#888' },
  content: { fontSize: 16, lineHeight: 24 },
});