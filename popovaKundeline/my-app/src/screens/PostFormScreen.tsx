// src/screens/PostFormScreen.tsx
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Button, SafeAreaView, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { usePostsStore } from '../store/postsStore';
import { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'PostForm'>;

export default function PostFormScreen({ route, navigation }: Props) {
  const postId = route.params?.id;
  const isEditing = postId !== undefined;

  const existing = usePostsStore((s) =>
    isEditing ? s.posts.find((p) => p.id === postId) : undefined
  );
  const addPost = usePostsStore((s) => s.addPost);
  const editPost = usePostsStore((s) => s.editPost);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [content, setContent] = useState(existing?.content ?? '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    if (!trimmedTitle || !trimmedContent) {
      Alert.alert('Ошибка', 'Заполните заголовок и содержание');
      return;
    }

    setIsSaving(true);
    try {
      if (isEditing) {
        await editPost(postId, trimmedTitle, trimmedContent);
      } else {
        await addPost(trimmedTitle, trimmedContent);
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert('Ошибка', err instanceof Error ? err.message : 'Не удалось сохранить');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.label}>Заголовок</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Введите заголовок"
        />
        <Text style={styles.label}>Содержание</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={content}
          onChangeText={setContent}
          placeholder="Введите текст поста"
          multiline
        />
        <Button
          title={
            isSaving
              ? 'Сохранение...'
              : isEditing
                ? 'Сохранить изменения'
                : 'Создать пост'
          }
          onPress={handleSave}
          disabled={isSaving}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  form: { padding: 16 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 6, color: '#333' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
    fontSize: 16,
  },
  textArea: { height: 150, textAlignVertical: 'top' },
});
