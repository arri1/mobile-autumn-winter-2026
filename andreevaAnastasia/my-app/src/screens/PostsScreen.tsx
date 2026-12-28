import { useNavigation } from '@react-navigation/native';
import { TextInput , ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { ui } from '../ui';
import { useEffect, useLayoutEffect, useState } from 'react';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { usePostsStore } from '../store/postsStore';
import type { PostsStackParamList } from './PostsStack';

export default function PostsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<PostsStackParamList>>();
  const posts = usePostsStore(s => s.posts);
  const loading = usePostsStore(s => s.loading);
  const error = usePostsStore(s => s.error);
  const fetchPosts = usePostsStore(s => s.fetchPosts);
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const filtered = posts.filter(p => [p.title, p.content].some(value => value.toLowerCase().includes(term)));
  useEffect(() => { void fetchPosts(); }, [fetchPosts]);

  useLayoutEffect(() => {
    navigation.setOptions({ headerRight: () => loading || error ? null : (
      <Pressable accessibilityRole="button" style={{ padding: 12 }} onPress={() => navigation.navigate('Editor')}>
        <Text style={{ color: '#111', fontWeight: '600', fontSize: 15 }}>+ Новый</Text>
      </Pressable>
    ) });
  }, [navigation, loading, error]);

  if (loading && !posts.length) {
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
        <Pressable
          style={styles.button}
          onPress={fetchPosts}
        >
          <Text style={styles.buttonText}>Повторить</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={filtered}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={<TextInput style={ui.input} placeholder="Поиск по постам" value={query} onChangeText={setQuery} />}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.list}
      refreshing={loading}
      onRefresh={fetchPosts}
      ListEmptyComponent={<Text style={styles.empty}>{term ? 'Ничего не найдено' : 'Постов нет'}</Text>}
      renderItem={({ item }) => (
        <Pressable
          style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
          onPress={() => navigation.navigate('PostView', { id: item.id })}
        >
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.content} numberOfLines={3}>
            {item.content}
          </Text>
          <Text style={styles.date}>{new Date(item.created_at).toLocaleString('ru-RU')}</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  list: {
    width: '100%', maxWidth: 720, alignSelf: 'center',
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#f4f4f5',
    borderRadius: 12,
    padding: 14,
  },
  cardPressed: {
    opacity: 0.7,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
    color: '#111',
  },
  content: {
    fontSize: 15,
    color: '#333',
  },
  date: {
    fontSize: 12,
    color: '#888',
    marginTop: 8,
  },
  error: {
    color: '#c00',
    marginBottom: 12,
    textAlign: 'center',
  },
  empty: {
    textAlign: 'center',
    color: '#888',
    marginTop: 40,
  },
  button: {
    backgroundColor: '#111',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
