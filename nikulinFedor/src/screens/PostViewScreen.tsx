import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';

import { deletePost, formatPostDate, getPost, type Post } from '../api';
import CampusScreen from '../components/CampusScreen';
import { colors } from '../theme';
import { courseStyles } from './courseStyles';
import { usePostRequest } from './usePostRequest';

function isMine(post: Post) {
  return post.title.trim().toLocaleLowerCase('ru-RU').startsWith('никулин:');
}

function PostContent({ id }: { id: number }) {
  const load = useCallback((signal: AbortSignal) => getPost(id, signal), [id]);
  const { result, retry } = usePostRequest(load);
  const [deleting, setDeleting] = useState(false);

  if (result.status === 'loading') {
    return (
      <View style={courseStyles.card} accessibilityLiveRegion="polite">
        <ActivityIndicator color={colors.green} />
        <Text style={courseStyles.muted}>Загрузка поста…</Text>
      </View>
    );
  }

  if (result.status === 'error') {
    return (
      <View style={courseStyles.card}>
        <Text accessibilityRole="alert" style={courseStyles.text}>{result.message}</Text>
        <Pressable accessibilityRole="button" onPress={() => retry()} style={courseStyles.button}>
          <Text style={courseStyles.buttonText}>Повторить</Text>
        </Pressable>
      </View>
    );
  }

  const post = result.data;
  async function remove() {
    if (deleting) return;
    const confirmed = await new Promise<boolean>((resolve) => Alert.alert('Удалить пост?', 'Это действие нельзя отменить.', [
      { text: 'Отмена', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Удалить', style: 'destructive', onPress: () => resolve(true) },
    ]));
    if (!confirmed) return;
    setDeleting(true);
    try {
      await deletePost(post.id, new AbortController().signal);
      router.dismissTo('/posts');
    } catch (cause) {
      Alert.alert('Не удалось удалить', cause instanceof Error ? cause.message : 'Попробуй ещё раз.');
    } finally { setDeleting(false); }
  }

  return (
    <View style={courseStyles.card}>
      <Text accessibilityRole="header" style={courseStyles.title}>{post.title}</Text>
      <Text style={courseStyles.muted}>{formatPostDate(post.created_at)}</Text>
      <Text selectable style={courseStyles.text}>{post.content}</Text>
      {isMine(post) ? (
        <View style={{ gap: 10 }}>
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/posts/edit/[id]', params: { id: String(post.id) } })} style={courseStyles.button}>
            <Text style={courseStyles.buttonText}>Изменить</Text>
          </Pressable>
          <Pressable accessibilityRole="button" disabled={deleting} onPress={remove} style={[courseStyles.button, { backgroundColor: colors.danger }, deleting && courseStyles.dimmed]}>
            {deleting && <ActivityIndicator color={colors.paper} />}<Text style={courseStyles.buttonText}>{deleting ? 'Удаляем…' : 'Удалить'}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

export default function PostViewScreen() {
  const { id: routeId } = useLocalSearchParams<{ id?: string }>();
  const id = typeof routeId === 'string' && /^\d+$/.test(routeId) ? Number(routeId) : NaN;

  return (
    <CampusScreen>
      <Pressable accessibilityRole="button" onPress={() => router.dismissTo('/posts')}>
        <Text style={courseStyles.link}>← К постам</Text>
      </Pressable>
      {Number.isSafeInteger(id) && id > 0 ? <PostContent key={id} id={id} /> : (
        <Text accessibilityRole="alert" style={courseStyles.text}>Неверный номер поста.</Text>
      )}
    </CampusScreen>
  );
}
