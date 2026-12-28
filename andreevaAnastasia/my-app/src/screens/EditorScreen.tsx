import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PostsStackParamList } from './PostsStack';
import { usePostsStore } from '../store/postsStore';
import { Button, ui } from '../ui';

export default function EditorScreen({ navigation, route }: NativeStackScreenProps<PostsStackParamList, 'Editor'>) {
  const id = route.params?.id;
  const post = usePostsStore(s => s.posts.find(item => item.id === id));
  const addPost = usePostsStore(s => s.addPost);
  const editPost = usePostsStore(s => s.editPost);
  const [title, setTitle] = useState(post?.title ?? '');
  const [content, setContent] = useState(post?.content ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function save() {
    if (saving) return;
    if (!title.trim() || !content.trim()) return setError('Заполните заголовок и текст');
    setSaving(true);
    setError('');
    try {
      if (id !== undefined) await editPost(id, title.trim(), content.trim());
      else await addPost(title.trim(), content.trim());
      navigation.goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось сохранить пост');
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[ui.page, { justifyContent: 'flex-start' }]} keyboardShouldPersistTaps="handled">
        <View style={[ui.form, { maxWidth: 680 }]}>
          <Text style={ui.label}>Заголовок</Text>
          <TextInput style={ui.input} value={title} onChangeText={setTitle} editable={!saving} placeholder="Название поста" />
          <Text style={ui.label}>Текст</Text>
          <TextInput style={[ui.input, { minHeight: 180, textAlignVertical: 'top' }]} multiline
            value={content} onChangeText={setContent} editable={!saving} placeholder="Напишите текст" />
          {!!error && <Text style={ui.error}>{error}</Text>}
          <Button label={saving ? 'Сохранение…' : 'Сохранить'} disabled={saving} onPress={save} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
