import { Ionicons } from '@expo/vector-icons';
import { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { isMine, timeAgo, unsignTitle, type Post } from '../api';
import type { PostsStackParamList } from '../navigation/types';
import { usePostsStore } from '../store/postsStore';
import { makeStyles, radius, space, type, useColors } from '../theme';
import { Badge, Banner, EmptyState, SegmentedControl, TextField } from '../ui';

type Props = NativeStackScreenProps<PostsStackParamList, 'PostsList'>;

// Список постов из стора. Спеки: SPECS/lab-posts.md, SPECS/lab-posts-store.md
export default function PostsScreen({ navigation }: Props) {
  const styles = useStyles();
  const c = useColors();
  const posts = usePostsStore((s) => s.posts);
  const loading = usePostsStore((s) => s.loading);
  const error = usePostsStore((s) => s.error);
  const fetchPosts = usePostsStore((s) => s.fetchPosts);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'mine'>('all');

  // один раз при открытии, дальше список меняют сами экшены стора
  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Новый пост"
          hitSlop={8}
          onPress={() => navigation.navigate('PostForm')}
          style={styles.add}
        >
          <Ionicons name="add" size={28} color={c.accentText} />
        </Pressable>
      ),
    });
  }, [navigation, c, styles]);

  if (posts.length === 0 && (loading || error)) {
    return (
      <View style={styles.center}>
        {loading ? (
          <ActivityIndicator size="large" accessibilityLabel="Загрузка" />
        ) : (
          <EmptyState
            title="Посты не загрузились"
            description={error ?? undefined}
            action={{ label: 'Повторить', onPress: fetchPosts }}
          />
        )}
      </View>
    );
  }

  const words = query.trim().toLowerCase();
  const shown = posts.filter(
    (p) =>
      (filter === 'all' || isMine(p)) && `${p.title} ${p.content}`.toLowerCase().includes(words),
  );

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={shown}
      keyExtractor={(p) => String(p.id)}
      refreshing={loading}
      onRefresh={fetchPosts}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      ListHeaderComponent={
        <View style={styles.header}>
          {error && (
            <Banner
              title={error}
              description="Показываю сохранённые посты"
              action={{ label: 'Повторить', onPress: fetchPosts }}
            />
          )}
          <TextField
            label="Поиск"
            isLabelHidden
            value={query}
            onChange={setQuery}
            placeholder="Поиск"
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
          <SegmentedControl
            label="Какие посты показывать"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'Все' },
              { value: 'mine', label: 'Мои' },
            ]}
          />
        </View>
      }
      ListEmptyComponent={<EmptyState title={words ? 'Ничего не нашлось' : 'Постов нет'} />}
      renderItem={({ item, index }) => (
        <PostRow
          post={item}
          isFirst={index === 0}
          isLast={index === shown.length - 1}
          onPress={() => navigation.navigate('PostView', { id: item.id })}
        />
      )}
    />
  );
}

type PostRowProps = { post: Post; isFirst: boolean; isLast: boolean; onPress: () => void };

function PostRow({ post, isFirst, isLast, onPress }: PostRowProps) {
  const styles = useStyles();
  const mine = isMine(post);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        isFirst && styles.first,
        isLast ? styles.last : styles.divider,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.title} numberOfLines={2}>
        {mine ? unsignTitle(post.title) : post.title}
      </Text>
      <Text style={styles.text} numberOfLines={2}>
        {post.content}
      </Text>
      <View style={styles.meta}>
        {mine && <Badge label="Мой" />}
        <Text style={styles.date}>{timeAgo(post.created_at)}</Text>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  add: { minWidth: 36, minHeight: 36, alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, justifyContent: 'center', backgroundColor: c.body },
  list: { flex: 1, backgroundColor: c.body },
  content: { flexGrow: 1, padding: space.lg },
  header: { gap: space.md, marginBottom: space.lg },
  row: { gap: space.xs, padding: space.lg, backgroundColor: c.surface },
  first: { borderTopLeftRadius: radius.container, borderTopRightRadius: radius.container },
  last: { borderBottomLeftRadius: radius.container, borderBottomRightRadius: radius.container },
  divider: { borderBottomWidth: 1, borderBottomColor: c.border },
  pressed: { opacity: 0.6 },
  title: { ...type.label, fontWeight: '600', color: c.text },
  text: { ...type.body, fontSize: 15, lineHeight: 21, color: c.textSecondary },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.xs },
  date: { ...type.small, color: c.textSecondary },
}));
