import { useFocusEffect , useNavigation } from '@react-navigation/native';
import { TextInput , ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { ui } from '../ui';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getPosts, Post } from '../api';
import type { PostsStackParamList } from './PostsStack';

export default function PostsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<PostsStackParamList>>();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const ticket = useRef(0);
  const term = query.trim().toLowerCase();
  const filtered = posts.filter(p => [p.title, p.content].some(value => value.toLowerCase().includes(term)));
  const load = useCallback(async () => {
    const current = ++ticket.current;
    setError(null);
    try {
      const data = await getPosts();
      if (current === ticket.current) setPosts(data);
    } catch (e) {
      if (current === ticket.current) setError(e instanceof Error ? e.message : 'Не удалось загрузить');
    } finally {
      if (current === ticket.current) { setLoading(false); setRefreshing(false); }
    }
  }, []);

  useFocusEffect(useCallback(() => {
    load();
    return () => { ticket.current++; };
  }, [load]));

  useLayoutEffect(() => {
    navigation.setOptions({ headerRight: () => (
      <Pressable accessibilityRole="button" style={{ padding: 12 }} onPress={() => navigation.navigate('Editor')}>
        <Text style={{ color: '#111', fontWeight: '600', fontSize: 15 }}>+ Новый</Text>
      </Pressable>
    ) });
  }, [navigation]);

  if (loading) {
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
          onPress={() => {
            setLoading(true);
            load();
          }}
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
      refreshing={refreshing}
      onRefresh={() => { setRefreshing(true); load(); }}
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
