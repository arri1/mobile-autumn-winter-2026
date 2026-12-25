import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getPost, updatePost } from '../api';
import { student } from '../student';
import { colors } from '../theme';
import { courseStyles } from './courseStyles';

export default function PostEditorScreen() {
  const { id: routeId } = useLocalSearchParams<{ id?: string }>();
  const id = typeof routeId === 'string' && /^\d+$/.test(routeId) ? Number(routeId) : NaN;
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(Number.isNaN(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!Number.isSafeInteger(id) || id < 1) return;
    const controller = new AbortController();
    request.current = controller;
    getPost(id, controller.signal).then((post) => {
      if (controller.signal.aborted) return;
      setTitle(post.title.replace(new RegExp(`^${student.lastName}:\\s*`), ''));
      setContent(post.content);
    }).catch((cause) => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Не удалось загрузить пост.');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => { controller.abort(); request.current = null; };
  }, [id]);

  const save = useCallback(async () => {
    if (!Number.isSafeInteger(id) || !title.trim() || !content.trim() || saving) return;
    const controller = new AbortController();
    request.current = controller;
    setSaving(true); setError('');
    try {
      await updatePost(id, `${student.lastName}: ${title.trim()}`, content.trim(), controller.signal);
      router.back();
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Не удалось сохранить изменения.');
    } finally {
      if (request.current === controller) { request.current = null; setSaving(false); }
    }
  }, [content, id, saving, title]);

  if (loading) return <SafeAreaView style={styles.center}><ActivityIndicator color={colors.green} /><Text style={courseStyles.muted}>Загрузка поста…</Text></SafeAreaView>;

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.form}>
          <Pressable onPress={() => router.back()} accessibilityRole="button"><Text style={courseStyles.link}>← Назад</Text></Pressable>
          <Text accessibilityRole="header" style={courseStyles.title}>Изменить пост</Text>
          <Text style={courseStyles.muted}>Редактируются только записи с твоей фамилией.</Text>
          <Text style={courseStyles.label}>Заголовок</Text>
          <TextInput value={title} onChangeText={setTitle} editable={!saving} style={courseStyles.input} placeholder="Заголовок" placeholderTextColor={colors.muted} />
          <Text style={courseStyles.label}>Текст</Text>
          <TextInput value={content} onChangeText={setContent} editable={!saving} multiline textAlignVertical="top" style={[courseStyles.input, styles.content]} placeholder="Текст поста" placeholderTextColor={colors.muted} />
          {error ? <Text accessibilityRole="alert" style={courseStyles.error}>{error}</Text> : null}
          <Pressable disabled={saving || !title.trim() || !content.trim()} onPress={save} style={({ pressed }) => [courseStyles.button, (pressed || saving || !title.trim() || !content.trim()) && courseStyles.dimmed]}>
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
