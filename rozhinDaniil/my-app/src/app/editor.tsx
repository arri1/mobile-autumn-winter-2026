import type { Post } from '../api';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { usePostsStore } from '../store/postsStore';
import { colors, fonts, radius, shadows, spacing } from '../theme';

type Field = 'title' | 'content';

export default function CreatePostScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = usePostsStore(s => s.posts.find(post => post.id === Number(id)));
  const loaded = usePostsStore(s => s.loaded);
  const fetchPosts = usePostsStore(s => s.fetchPosts);
  const loadError = usePostsStore(s => s.error);
  React.useEffect(() => {
    if (id && !loaded) void fetchPosts();
  }, [id, loaded, fetchPosts]);
  if (id && !editing) {
    if (!loaded && !loadError) return <ActivityIndicator size="large" />;
    return <Text>{loadError ?? 'Пост не найден'}</Text>;
  }
  return <Editor key={id} editing={editing} />;
}

function Editor({ editing }: { editing?: Post }) {
  const addPost = usePostsStore(s => s.addPost);
  const editPost = usePostsStore(s => s.editPost);
  const [title, setTitle] = useState(editing?.title ?? '');
  const [content, setContent] = useState(editing?.content ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<Field | null>(null);

  async function save() {
    const t = title.trim();
    const c = content.trim();

    if (!t || !c) {
      setError('Заполните заголовок и текст поста');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await editPost(editing.id, t, c);
      } else {
        await addPost(t, c);
      }
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось сохранить');
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.label}>Заголовок</Text>
          <TextInput
            style={[
              styles.input,
              focusedField === 'title' && styles.inputFocused,
            ]}
            value={title}
            onChangeText={setTitle}
            onFocus={() => setFocusedField('title')}
            onBlur={() => setFocusedField(null)}
            placeholder="Введите заголовок"
            placeholderTextColor={colors.textSoft}
            selectionColor={colors.primary}
            editable={!saving}
            returnKeyType="next"
          />

          <Text style={[styles.label, styles.labelSpaced]}>Текст</Text>
          <TextInput
            style={[
              styles.input,
              styles.multiline,
              focusedField === 'content' && styles.inputFocused,
            ]}
            value={content}
            onChangeText={setContent}
            onFocus={() => setFocusedField('content')}
            onBlur={() => setFocusedField(null)}
            placeholder="Введите текст поста"
            placeholderTextColor={colors.textSoft}
            selectionColor={colors.primary}
            multiline
            textAlignVertical="top"
            editable={!saving}
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              saving && styles.buttonDisabled,
              pressed && !saving && styles.buttonPressed,
            ]}
            onPress={save}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>
                {editing ? 'Сохранить' : 'Опубликовать'}
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  label: {
    fontWeight: '600',
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  labelSpaced: {
    marginTop: spacing.lg,
  },
  input: {
    minHeight: 50,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    outlineWidth: 0,
  },
  inputFocused: {
    borderColor: colors.primary,
  },
  multiline: {
    minHeight: 180,
    lineHeight: 24,
  },
  error: {
    marginTop: spacing.md,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.danger,
  },
  button: {
    minHeight: 50,
    marginTop: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    ...shadows.floating,
  },
  buttonPressed: {
    backgroundColor: colors.primaryPressed,
    transform: [{ scale: 0.99 }],
  },
  buttonDisabled: {
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 15,
  },
});
