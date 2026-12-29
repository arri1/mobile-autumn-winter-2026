import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { authorPrefix, isMine } from '../student';
import { usePostsStore } from '../store/postsStore';
import { colors } from '../theme';
import { courseStyles } from './courseStyles';

export default function PostEditorScreen() {
  const fetchPost = usePostsStore((state) => state.fetchPost);
  const editPost = usePostsStore((state) => state.editPost);
  const { id: routeId } = useLocalSearchParams<{ id?: string }>();
  const id = typeof routeId === 'string' && /^\d+$/.test(routeId) ? Number(routeId) : NaN;
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const validId = Number.isSafeInteger(id) && id > 0;
  const [loading, setLoading] = useState(validId);
  const [editable, setEditable] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!Number.isSafeInteger(id) || id < 1) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
      setLoading(false);
      setError('Сервер долго отвечает. Открой пост ещё раз.');
    }, 12000);
    fetchPost(id, controller.signal).then((post) => {
      if (controller.signal.aborted) return;
      if (!isMine(post)) {
        setError('Редактировать можно только свою запись.');
        return;
      }
      setTitle(post.title.trimStart().slice(authorPrefix.trimEnd().length).trim());
      setContent(post.content);
      setEditable(true);
    }).catch((cause) => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Не удалось загрузить пост.');
    }).finally(() => {
      clearTimeout(timeout);
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => {
      clearTimeout(timeout);
      controller.abort();
      request.current?.abort();
      request.current = null;
    };
  }, [fetchPost, id]);

  const save = useCallback(async () => {
    if (!editable || !title.trim() || !content.trim() || request.current) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    request.current = controller;
    setSaving(true); setError('');
    try {
      await editPost(id, authorPrefix + title.trim(), content.trim(), controller.signal);
      if (!controller.signal.aborted) router.dismissTo('/posts');
    } catch (cause) {
      if (request.current === controller) {
        setError(controller.signal.aborted ? 'Сервер долго отвечает. Проверь, сохранились ли изменения.' : cause instanceof Error ? cause.message : 'Не удалось сохранить изменения.');
      }
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) { request.current = null; setSaving(false); }
    }
  }, [content, editPost, editable, id, title]);

  if (loading) return <SafeAreaView style={styles.center}><ActivityIndicator color={colors.green} /><Text style={courseStyles.muted}>Загрузка поста…</Text></SafeAreaView>;

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.form}>
          <Pressable onPress={() => router.back()} accessibilityRole="button"><Text style={courseStyles.link}>← Назад</Text></Pressable>
          <Text accessibilityRole="header" style={courseStyles.title}>Изменить пост</Text>
          {!validId && <Text accessibilityRole="alert" style={courseStyles.error}>Неверный номер поста.</Text>}
          <Text style={courseStyles.muted}>Редактируются только записи с твоей фамилией.</Text>
          <Text style={courseStyles.label}>Заголовок</Text>
          <TextInput accessibilityLabel="Заголовок" value={title} onChangeText={setTitle} editable={editable && !saving} style={courseStyles.input} placeholder="Заголовок" placeholderTextColor={colors.muted} />
          <Text style={courseStyles.label}>Текст</Text>
          <TextInput accessibilityLabel="Текст поста" value={content} onChangeText={setContent} editable={editable && !saving} multiline textAlignVertical="top" style={[courseStyles.input, styles.content]} placeholder="Текст поста" placeholderTextColor={colors.muted} />
          {error ? <Text accessibilityRole="alert" style={courseStyles.error}>{error}</Text> : null}
          <Pressable accessibilityRole="button" disabled={!editable || saving || !title.trim() || !content.trim()} onPress={save} style={({ pressed }) => [courseStyles.button, (pressed || !editable || saving || !title.trim() || !content.trim()) && courseStyles.dimmed]}>
            {saving && <ActivityIndicator color={colors.paper} />}<Text style={courseStyles.buttonText}>{saving ? 'Сохраняем…' : 'Сохранить'}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  keyboard: { flex: 1 },
  form: { alignSelf: 'center', width: '100%', maxWidth: 600, padding: 20, gap: 12 },
  content: { minHeight: 180 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: colors.background },
});
