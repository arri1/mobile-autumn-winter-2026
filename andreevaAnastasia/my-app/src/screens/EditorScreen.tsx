import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PostsStackParamList } from './PostsStack';
import { createPost, updatePost } from '../api';
import { Button, ui } from '../ui';

export default function EditorScreen({ navigation, route }: NativeStackScreenProps<PostsStackParamList, 'Editor'>) {
  const post = route.params?.post;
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
      if (post) await updatePost(post.id, title.trim(), content.trim());
      else await createPost(title.trim(), content.trim());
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
