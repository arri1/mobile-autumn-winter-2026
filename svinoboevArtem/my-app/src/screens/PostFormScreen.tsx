import { useLayoutEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MY_SURNAME } from '../api';
import { Button } from '../components';
import { usePostsStore } from '../store/postsStore';
import { colors } from '../theme';
import type { PostsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<PostsStackParamList, 'PostForm'>;

// Создание (POST) и редактирование (PUT) поста. Спеки: SPECS/lab-create-post.md, SPECS/lab-edit-post.md
export default function PostFormScreen({ route, navigation }: Props) {
  const id = route.params?.id;
  const isEdit = id !== undefined;

  const post = usePostsStore((s) => s.posts.find((p) => p.id === id));
  const addPost = usePostsStore((s) => s.addPost);
  const editPost = usePostsStore((s) => s.editPost);

  // текст формы остаётся в useState, в стор уходит только готовый пост
  const [title, setTitle] = useState(post?.title ?? '');
  const [content, setContent] = useState(post?.content ?? '');
  const [sending, setSending] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? 'Редактирование' : 'Новый пост' });
  }, [navigation, isEdit]);

  const canSubmit = title.trim().length > 0 && content.trim().length > 0 && !sending;

  async function submit() {
    if (!canSubmit) return;
    // если фамилию не написал, дописываю сам
    const cleanTitle = title.trim();
    const hasSurname = cleanTitle.toLowerCase().includes(MY_SURNAME.toLowerCase());
    const input = {
      title: hasSurname ? cleanTitle : `${cleanTitle} · ${MY_SURNAME}`,
      content: content.trim(),
    };

    setSending(true);
    try {
      if (isEdit) {
        await editPost(id, input);
        Alert.alert('Готово', 'Пост обновлён');
      } else {
        await addPost(input);
        Alert.alert('Готово', 'Пост опубликован');
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось отправить');
    } finally {
      setSending(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Заголовок</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="О чём пост"
          placeholderTextColor={colors.disabled}
          maxLength={120}
          editable={!sending}
        />
        <Text style={styles.hint}>Фамилия «{MY_SURNAME}» добавится к заголовку автоматически.</Text>

        <Text style={styles.label}>Текст</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={content}
          onChangeText={setContent}
          placeholder="Текст поста"
          placeholderTextColor={colors.disabled}
          multiline
          textAlignVertical="top"
          editable={!sending}
        />

        <Button
          title={sending ? 'Отправка…' : isEdit ? 'Сохранить' : 'Опубликовать'}
          disabled={!canSubmit}
          onPress={submit}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: 16, gap: 8 },
  label: { fontSize: 15, fontWeight: '600', color: colors.text, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  multiline: { minHeight: 160 },
  hint: { fontSize: 12, color: colors.textSecondary },
});
