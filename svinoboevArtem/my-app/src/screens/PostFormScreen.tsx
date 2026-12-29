import { useEffect, useLayoutEffect, useState } from 'react';
import { Alert } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MY_SURNAME, reasonOf, signTitle, unsignTitle } from '../api';
import type { PostsStackParamList } from '../navigation/types';
import { usePostsStore } from '../store/postsStore';
import { Banner, Button, Screen, TextField } from '../ui';

type Props = NativeStackScreenProps<PostsStackParamList, 'PostForm'>;

// Создание (POST) и редактирование (PUT) поста. Спеки: SPECS/lab-create-post.md, SPECS/lab-edit-post.md
export default function PostFormScreen({ route, navigation }: Props) {
  const id = route.params?.id;
  const isEdit = id !== undefined;

  const post = usePostsStore((s) => s.posts.find((p) => p.id === id));
  const addPost = usePostsStore((s) => s.addPost);
  const editPost = usePostsStore((s) => s.editPost);

  // текст формы остаётся в useState, в стор уходит только готовый пост
  const [initial] = useState({ title: unsignTitle(post?.title ?? ''), content: post?.content ?? '' });
  const [title, setTitle] = useState(initial.title);
  const [content, setContent] = useState(initial.content);
  const [status, setStatus] = useState<'editing' | 'sending' | 'done'>('editing');
  const [error, setError] = useState<string | null>(null);

  const sending = status === 'sending';
  const isChanged = title !== initial.title || content !== initial.content;
  const canSubmit = title.trim() !== '' && content.trim() !== '' && isChanged;

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? 'Изменить пост' : 'Новый пост' });
  }, [navigation, isEdit]);

  // срабатывает и на «Назад», и на свайп от края
  usePreventRemove(sending || (isChanged && status !== 'done'), ({ data }) => {
    if (sending) return; // запрос уже ушёл, форма закроется сама
    Alert.alert('Уйти без сохранения?', 'Текст пропадёт.', [
      { text: 'Остаться', style: 'cancel' },
      { text: 'Уйти', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });

  // ухожу только после перерисовки, когда предупреждение уже снято
  useEffect(() => {
    if (status === 'done') navigation.goBack();
  }, [status, navigation]);

  async function submit() {
    // если фамилию не написал, дописываю сам
    const input = { title: signTitle(title.trim()), content: content.trim() };
    setStatus('sending');
    setError(null);
    try {
      if (isEdit) await editPost(id, input);
      else await addPost(input);
      setStatus('done');
    } catch (e) {
      setError(reasonOf(e));
      setStatus('editing');
    }
  }

  return (
    <Screen>
      {error !== null && <Banner title="Пост не отправился" description={`Причина: ${error}.`} />}
      <TextField
        label="Заголовок"
        value={title}
        onChange={setTitle}
        description={`Фамилия «${MY_SURNAME}» добавится сама`}
        maxLength={120}
        editable={!sending}
      />
      <TextField label="Текст" value={content} onChange={setContent} multiline editable={!sending} />
      <Button
        label={isEdit ? 'Сохранить' : 'Опубликовать'}
        isDisabled={!canSubmit}
        isLoading={sending}
        onPress={submit}
      />
    </Screen>
  );
}
