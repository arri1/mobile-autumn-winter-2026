import { useEffect } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { LabsStackParamList } from '../navigation/types';
import { usePostsStore } from '../store/postsStore';

type Props = NativeStackScreenProps<LabsStackParamList, 'Posts'>;

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('ru-RU');
}

export function PostsScreen({ navigation }: Props) {
  const posts = usePostsStore((state) => state.posts);
  const loading = usePostsStore((state) => state.loading);
  const error = usePostsStore((state) => state.error);
  const fetchPosts = usePostsStore((state) => state.fetchPosts);

  useEffect(() => {
    void fetchPosts();
  }, [fetchPosts]);

  if (loading && posts.length === 0) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#176b57" /><Text style={styles.statusText}>Загружаем посты…</Text></View>;
  }

  if (error && posts.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Не получилось загрузить посты</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <Pressable accessibilityRole="button" onPress={() => { void fetchPosts(); }} style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
          <Text style={styles.retryText}>Повторить</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={posts}
      keyExtractor={(post) => String(post.id)}
      contentContainerStyle={posts.length ? styles.list : styles.emptyList}
      refreshing={loading && posts.length > 0}
      onRefresh={() => void fetchPosts()}
      ListHeaderComponent={(
        <View style={styles.listHeader}>
          <View style={styles.headerCopy}>
            <Text style={styles.listTitle}>Посты курса</Text>
            <Text style={styles.listIntro}>Создавай публикации и делись идеями.</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Создать пост" onPress={() => navigation.navigate('PostEditor', {})} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
            <Text style={styles.addButtonText}>＋</Text>
          </Pressable>
          {error ? <Text style={styles.inlineError}>{error}</Text> : null}
        </View>
      )}
      ListEmptyComponent={<Text style={styles.emptyText}>Постов пока нет. Создай первый!</Text>}
      renderItem={({ item }) => (
        <Pressable accessibilityRole="button" accessibilityLabel={`Открыть пост: ${item.title}`} onPress={() => navigation.navigate('PostView', { id: item.id })} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardContent} numberOfLines={4}>{item.content}</Text>
          <Text style={styles.date}>{formatDate(item.created_at)}</Text>
          <Text style={styles.openHint}>Открыть пост →</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, backgroundColor: '#f7f5ee' },
  statusText: { color: '#68716b', fontSize: 14, marginTop: 12 },
  errorTitle: { color: '#202b26', fontSize: 19, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  errorMessage: { color: '#a13e35', fontSize: 14, lineHeight: 21, textAlign: 'center', marginBottom: 18 },
  retryButton: { backgroundColor: '#176b57', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14 },
  retryText: { color: '#fffefa', fontWeight: '700' },
  pressed: { opacity: 0.75 },
  list: { padding: 16, gap: 12, backgroundColor: '#f7f5ee' },
  emptyList: { flexGrow: 1, padding: 16, backgroundColor: '#f7f5ee' },
  listHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginBottom: 4 },
  headerCopy: { flex: 1, minWidth: 200 },
  listTitle: { color: '#202b26', fontSize: 24, fontWeight: '800', marginBottom: 5 },
  listIntro: { color: '#68716b', fontSize: 14 },
  addButton: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#176b57', alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
  addButtonText: { color: '#fffefa', fontSize: 27, fontWeight: '500', lineHeight: 30 },
  inlineError: { flexBasis: '100%', color: '#a13e35', fontSize: 13, marginTop: 10 },
  emptyText: { color: '#68716b', fontSize: 15, textAlign: 'center', marginTop: 48 },
  card: { backgroundColor: '#fffefa', borderRadius: 18, borderWidth: 1, borderColor: '#e9e7df', padding: 16 },
  cardTitle: { color: '#202b26', fontSize: 17, fontWeight: '700', lineHeight: 23, marginBottom: 8 },
  cardContent: { color: '#68716b', fontSize: 14, lineHeight: 21 },
  date: { color: '#8a908a', fontSize: 12, marginTop: 12 },
  openHint: { color: '#176b57', fontSize: 13, fontWeight: '700', marginTop: 12 },
});