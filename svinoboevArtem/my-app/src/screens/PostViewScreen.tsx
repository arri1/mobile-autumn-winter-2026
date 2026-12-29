import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { formatDate, isMine } from '../api';
import { Button } from '../components';
import { usePostsStore } from '../store/postsStore';
import { colors } from '../theme';
import type { PostsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<PostsStackParamList, 'PostView'>;

// Один пост, берётся из стора по id. Спеки: SPECS/lab-post-view.md, SPECS/lab-posts-store.md
export default function PostViewScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const post = usePostsStore((s) => s.posts.find((p) => p.id === id));
  const removePost = usePostsStore((s) => s.removePost);
  const [deleting, setDeleting] = useState(false);

  function confirmDelete() {
    Alert.alert('Точно удалить?', 'Пост удалится насовсем.', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await removePost(id);
            navigation.goBack();
          } catch (e) {
            setDeleting(false);
            Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось удалить');
          }
        },
      },
    ]);
  }

  // после удаления поста в сторе уже нет, а экран ещё закрывается
  if (!post && deleting) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Пост не найден</Text>
        <Button title="Назад" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const edited = post.updated_at !== post.created_at;

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.date}>
        {formatDate(post.created_at)}
        {edited ? ` · изменён ${formatDate(post.updated_at)}` : ''}
      </Text>
      <Text style={styles.content}>{post.content}</Text>

      {isMine(post) && (
        <View style={styles.actions}>
          <Button
            title="Изменить"
            variant="secondary"
            disabled={deleting}
            onPress={() => navigation.navigate('PostForm', { id: post.id })}
          />
          <Button
            title={deleting ? 'Удаление…' : 'Удалить'}
            variant="danger"
            disabled={deleting}
            onPress={confirmDelete}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  container: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  date: { fontSize: 12, color: colors.textSecondary },
  content: { fontSize: 16, lineHeight: 24, color: colors.text },
  actions: { flexDirection: 'row', gap: 12, marginTop: 12 },
  error: { color: colors.danger, marginBottom: 12, textAlign: 'center' },
});
