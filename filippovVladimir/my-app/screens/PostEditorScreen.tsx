import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { isMine, MY_SURNAME } from '../api';
import type { LabsStackParamList } from '../navigation/types';
import { usePostsStore } from '../store/postsStore';

type Props = NativeStackScreenProps<LabsStackParamList, 'PostEditor'>;

export function PostEditorScreen({ route, navigation }: Props) {
  const postId = route.params.id;
  const isEditing = postId !== undefined;
  const post = usePostsStore((state) => state.posts.find((item) => item.id === postId));
  const addPost = usePostsStore((state) => state.addPost);
  const editPost = usePostsStore((state) => state.editPost);
  const [title, setTitle] = useState(post?.title ?? '');
  const [content, setContent] = useState(post?.content ?? '');
  const [saving, setSaving] = useState(false);

  const cleanTitle = title.trim();
  const hasOwnerSurname = isMine({ title: cleanTitle });
  const canSave = cleanTitle !== '' && content.trim() !== '' && hasOwnerSurname && !saving &&
    (!isEditing || (post !== undefined && isMine(post)));

  async function handleSave() {
    const cleanContent = content.trim();
    if (!canSave) return;

    setSaving(true);
    try {
      if (postId === undefined) {
        await addPost(cleanTitle, cleanContent);
      } else {
        await editPost(postId, cleanTitle, cleanContent);
      }
      navigation.goBack();
    } catch (saveError) {
      Alert.alert('Не удалось сохранить пост', saveError instanceof Error ? saveError.message : 'Попробуй ещё раз.');
    } finally {
      setSaving(false);
    }
  }

  if (isEditing && (!post || !isMine(post))) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{post ? `Редактировать можно только свои посты. В заголовке должна быть фамилия «${MY_SURNAME}».` : 'Пост не найден в списке.'}</Text>
        <Pressable accessibilityRole="button" onPress={() => navigation.goBack()} style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>Назад</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.intro}>{isEditing ? 'Измени заголовок или текст публикации.' : 'Заполни поля, чтобы опубликовать новый пост.'}</Text>
        <Text style={styles.label}>Заголовок</Text>
        <TextInput
          accessibilityLabel="Заголовок поста"
          autoCapitalize="sentences"
          editable={!saving}
          onChangeText={setTitle}
          placeholder={`${MY_SURNAME}: заголовок поста`}
          style={styles.titleInput}
          value={title}
        />
        {cleanTitle && !hasOwnerSurname ? (
          <Text style={styles.ownershipHint}>Добавь фамилию «{MY_SURNAME}» в заголовок, чтобы приложение распознало пост как твой.</Text>
        ) : null}
        <Text style={styles.label}>Текст поста</Text>
        <TextInput
          accessibilityLabel="Текст поста"
          editable={!saving}
          multiline
          onChangeText={setContent}
          placeholder="О чём хочешь рассказать?"
          style={styles.bodyInput}
          textAlignVertical="top"
          value={content}
        />
        <Pressable
          accessibilityRole="button"
          disabled={!canSave}
          onPress={() => void handleSave()}
          style={({ pressed }) => [styles.saveButton, (pressed || saving) && styles.pressed, !canSave && styles.disabled]}
        >
          {saving ? (
            <View style={styles.saving}>
              <ActivityIndicator color="#fffefa" />
              <Text style={styles.saveButtonText}>Сохранение…</Text>
            </View>
          ) : <Text style={styles.saveButtonText}>{isEditing ? 'Сохранить изменения' : 'Опубликовать'}</Text>}
        </Pressable>
        <Pressable accessibilityRole="button" disabled={saving} onPress={() => navigation.goBack()} style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>Отмена</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f7f5ee' },
  content: { flexGrow: 1, padding: 22, backgroundColor: '#f7f5ee' },
  intro: { color: '#68716b', fontSize: 14, lineHeight: 21, marginBottom: 22 },
  label: { color: '#202b26', fontSize: 14, fontWeight: '700', marginBottom: 8 },
  titleInput: { minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: '#e2dfd4', backgroundColor: '#fffefa', color: '#202b26', fontSize: 16, paddingHorizontal: 15, marginBottom: 20 },
  bodyInput: { minHeight: 180, borderRadius: 14, borderWidth: 1, borderColor: '#e2dfd4', backgroundColor: '#fffefa', color: '#202b26', fontSize: 16, lineHeight: 23, padding: 15, marginBottom: 14 },
  ownershipHint: { color: '#76552a', fontSize: 13, lineHeight: 19, marginTop: -12, marginBottom: 16 },
  error: { color: '#a13e35', fontSize: 14, lineHeight: 20, marginBottom: 14 },
  saveButton: { minHeight: 52, borderRadius: 16, backgroundColor: '#176b57', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, marginTop: 8 },
  disabled: { opacity: 0.45 },
  saving: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  saveButtonText: { color: '#fffefa', fontSize: 15, fontWeight: '700' },
  pressed: { opacity: 0.72 },
  cancelButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  cancelButtonText: { color: '#68716b', fontSize: 15, fontWeight: '600' },
});