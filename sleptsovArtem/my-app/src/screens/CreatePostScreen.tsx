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
import { useColors, Palette, fonts, radius, spacing } from '../theme';

type Field = 'title' | 'content';

export default function CreatePostScreen({ route, navigation }: any) {
  const colors = useColors();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const editing = usePostsStore(s => s.posts.find(p => p.id === route.params?.id));
  const createPost = usePostsStore(s => s.addPost);
  const updatePost = usePostsStore(s => s.updatePost);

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
        await updatePost(editing.id, t, c);
      } else {
        await createPost(t, c);
      }
      navigation.goBack();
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
            onChangeText={value => {
              setTitle(value);
              setError(null);
            }}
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
            onChangeText={value => {
              setContent(value);
              setError(null);
            }}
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
              <ActivityIndicator color={colors.onPrimary} />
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

const makeStyles = (colors: Palette) => StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    paddingBottom: spacing.xxl,
  },
  card: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    padding: 20,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    marginBottom: 6,
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textMuted,
  },
  labelSpaced: {
    marginTop: 14,
  },
  input: {
    minHeight: 46,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  multiline: {
    minHeight: 170,
    lineHeight: 22,
  },
  error: {
    marginTop: spacing.md,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.danger,
  },
  button: {
    minHeight: 48,
    marginTop: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  buttonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.onPrimary,
    fontFamily: fonts.semibold,
    fontSize: 15,
  },
});
