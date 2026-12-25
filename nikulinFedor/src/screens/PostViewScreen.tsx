import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, Text, View } from 'react-native';

import { formatPostDate } from '../api';
import CampusScreen from '../components/CampusScreen';
import { isMine } from '../student';
import { usePostsStore } from '../store/postsStore';
import { colors } from '../theme';
import { courseStyles } from './courseStyles';
import { usePostRequest } from './usePostRequest';

function PostContent({ id }: { id: number }) {
  const fetchPost = usePostsStore((state) => state.fetchPost);
  const removePost = usePostsStore((state) => state.removePost);
  const post = usePostsStore((state) => state.posts.find((item) => item.id === id));
  const load = useCallback((signal: AbortSignal) => fetchPost(id, signal), [fetchPost, id]);
  const { result, retry } = usePostRequest(load);
  const [deleting, setDeleting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const deletingRef = useRef(false);

  if (!post && result.status === 'loading') {
    return (
      <View style={courseStyles.card} accessibilityLiveRegion="polite">
        <ActivityIndicator color={colors.green} />
        <Text style={courseStyles.muted}>Загрузка поста…</Text>
      </View>
    );
  }

  if (!post) {
    return (
      <View style={courseStyles.card}>
        <Text accessibilityRole="alert" style={courseStyles.text}>{result.status === 'error' ? result.message : 'Пост больше недоступен.'}</Text>
        <Pressable accessibilityRole="button" onPress={() => retry()} style={courseStyles.button}>
          <Text style={courseStyles.buttonText}>Повторить</Text>
        </Pressable>
      </View>
    );
  }

  async function remove() {
    if (!post || !isMine(post) || deletingRef.current) return;
    deletingRef.current = true;
    setConfirming(false);
    setDeleteError('');
    setDeleting(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      await removePost(post.id, controller.signal);
      router.dismissTo('/posts');
    } catch (cause) {
      setDeleteError(controller.signal.aborted ? 'Сервер долго отвечает. Обнови ленту и проверь запись.' : cause instanceof Error ? cause.message : 'Не удалось удалить пост.');
    } finally {
      clearTimeout(timeout);
      deletingRef.current = false;
      setDeleting(false);
    }
  }

  function confirmRemoval() {
    if (Platform.OS === 'web') {
      setConfirming(true);
      return;
    }
    Alert.alert('Удалить пост?', 'Это действие нельзя отменить.', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => void remove() },
    ]);
  }

  return (
    <View style={courseStyles.card}>
      <Text accessibilityRole="header" style={courseStyles.title}>{post.title}</Text>
      <Text style={courseStyles.muted}>{formatPostDate(post.created_at)}</Text>
      <Text selectable style={courseStyles.text}>{post.content}</Text>
      {isMine(post) && result.status !== 'error' ? (
        <View style={{ gap: 10 }}>
          {deleteError ? <Text accessibilityRole="alert" style={courseStyles.error}>{deleteError}</Text> : null}
          <Pressable accessibilityRole="button" disabled={deleting || confirming} onPress={() => router.push({ pathname: '/posts/edit/[id]', params: { id: String(post.id) } })} style={courseStyles.button}>
            <Text style={courseStyles.buttonText}>Изменить</Text>
          </Pressable>
          {confirming && <Text style={courseStyles.text}>Удалить этот пост без возможности восстановления?</Text>}
          {confirming && <Pressable accessibilityRole="button" onPress={() => setConfirming(false)}><Text style={courseStyles.link}>Отмена</Text></Pressable>}
          <Pressable accessibilityRole="button" disabled={deleting} onPress={confirming ? remove : confirmRemoval} style={[courseStyles.button, { backgroundColor: colors.danger }, deleting && courseStyles.dimmed]}>
            {deleting && <ActivityIndicator color={colors.paper} />}<Text style={courseStyles.buttonText}>{deleting ? 'Удаляем…' : confirming ? 'Подтвердить удаление' : 'Удалить'}</Text>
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
