import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import { useAuthStore } from '../src/store/authStore';
import { usePostsStore } from '../src/store/postsStore';
import { useAppTheme } from '../theme/useAppTheme';

export default function PostViewScreen({ route, navigation }: any) {
  const id = route.params.id as number;

  // Селекторы authStore
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);

  // Селекторы postsStore (берём пост из стора по id)
  const post = usePostsStore((state) =>
    state.posts.find((item) => item.id === id)
  );
  const isLocalOwner = usePostsStore((state) =>
    state.myLocalIds.includes(id)
  );
  const editPost = usePostsStore((state) => state.editPost);
  const removePost = usePostsStore((state) => state.removePost);

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(post?.title ?? '');
  const [editContent, setEditContent] = useState(post?.content ?? '');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const theme = useAppTheme();

  const isOwner = Boolean(
    token &&
      user &&
      post &&
      ((post as any).user_id === user.id || isLocalOwner)
  );

  const hasUnsavedChanges =
    isEditing &&
    post !== undefined &&
    (editTitle.trim() !== post.title.trim() ||
      editContent.trim() !== post.content.trim());

  // Предупреждение при попытке уйти с экрана с несохранёнными правками
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e: any) => {
      if (!hasUnsavedChanges || saving) {
        return;
      }

      e.preventDefault();

      Alert.alert(
        'Несохранённые изменения',
        'У вас есть несохранённые правки. Вы уверены, что хотите уйти и отменить их?',
        [
          { text: 'Остаться', style: 'cancel' },
          {
            text: 'Выйти без сохранения',
            style: 'destructive',
            onPress: () => navigation.dispatch(e.data.action),
          },
        ]
      );
    });

    return unsubscribe;
  }, [navigation, hasUnsavedChanges, saving]);

  function startEditing() {
    if (!post || !isOwner) return;
    setEditTitle(post.title);
    setEditContent(post.content);
    setIsEditing(true);
  }

  function handleCancelEdit() {
    if (hasUnsavedChanges) {
      Alert.alert(
        'Отменить изменения?',
        'Внесённые правки не будут сохранены.',
        [
          { text: 'Продолжить редактирование', style: 'cancel' },
          {
            text: 'Отменить правки',
            style: 'destructive',
            onPress: () => setIsEditing(false),
          },
        ]
      );
    } else {
      setIsEditing(false);
    }
  }

  async function handleSave() {
    if (!post || !isOwner) return;
    if (!editTitle.trim() || !editContent.trim()) {
      Alert.alert('Ошибка', 'Заголовок и текст поста не могут быть пустыми');
      return;
    }

    setSaving(true);
    try {
      await editPost(post.id, {
        title: editTitle.trim(),
        content: editContent.trim(),
      });
      setIsEditing(false);
      navigation.goBack();
    } catch (e) {
      Alert.alert(
        'Ошибка',
        e instanceof Error ? e.message : 'Не удалось сохранить изменения'
      );
      setSaving(false);
    }
  }

  function confirmDelete() {
    if (!post || !isOwner) return;
    Alert.alert('Удаление поста', 'Вы уверены, что хотите удалить этот пост?', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await removePost(post.id);
            navigation.goBack();
          } catch (e) {
            Alert.alert(
              'Ошибка',
              e instanceof Error ? e.message : 'Не удалось удалить пост'
            );
            setDeleting(false);
          }
        },
      },
    ]);
  }

  if (!post) {
    return (
      <View style={[styles.center, { backgroundColor: theme.bg }]}>
        <Text style={[styles.error, { color: theme.dangerText }]}>
          Пост не найден
        </Text>
        <Pressable
          style={[styles.btn, { backgroundColor: theme.btnBg }]}
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.btnText, { color: theme.btnText }]}>Назад</Text>
        </Pressable>
      </View>
    );
  }

  if (isEditing) {
    return (
      <ScrollView
        style={{ backgroundColor: theme.bg }}
        contentContainerStyle={[styles.container, { backgroundColor: theme.bg }]}
      >
        <Text style={[styles.label, { color: theme.subtext }]}>Заголовок</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              color: theme.text,
            },
          ]}
          value={editTitle}
          onChangeText={setEditTitle}
          placeholder="Заголовок"
          placeholderTextColor={theme.muted}
          editable={!saving}
        />

        <Text style={[styles.label, { color: theme.subtext }]}>Текст поста</Text>
        <TextInput
          style={[
            styles.input,
            styles.textArea,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              color: theme.text,
            },
          ]}
          value={editContent}
          onChangeText={setEditContent}
          placeholder="Текст поста"
          placeholderTextColor={theme.muted}
          multiline
          textAlignVertical="top"
          editable={!saving}
        />

        <View style={styles.actions}>
          <Pressable
            style={[styles.btn, { backgroundColor: theme.cancelBg }]}
            onPress={handleCancelEdit}
            disabled={saving}
          >
            <Text style={[styles.cancelBtnText, { color: theme.text }]}>
              Отмена
            </Text>
          </Pressable>

          <Pressable
            style={[styles.btn, { backgroundColor: theme.btnBg }]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={[styles.btnText, { color: theme.btnText }]}>
              {saving ? 'Сохранение...' : 'Сохранить'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.bg }}
      contentContainerStyle={[styles.container, { backgroundColor: theme.bg }]}
    >
      <Text style={[styles.title, { color: theme.text }]}>{post.title}</Text>

      <View style={styles.datesBox}>
        <Text style={[styles.date, { color: theme.muted }]}>
          Создано: {new Date(post.created_at).toLocaleString('ru-RU')}
        </Text>
        {post.updated_at &&
          Math.abs(
            new Date(post.updated_at).getTime() -
              new Date(post.created_at).getTime()
          ) > 1000 && (
            <Text style={[styles.date, { color: theme.muted }]}>
              Обновлено: {new Date(post.updated_at).toLocaleString('ru-RU')}
            </Text>
          )}
      </View>

      <Text style={[styles.content, { color: theme.body }]}>
        {post.content}
      </Text>

      {isOwner && (
        <View style={styles.footer}>
          <Pressable
            style={[styles.btn, { backgroundColor: theme.btnBg }]}
            onPress={startEditing}
            disabled={deleting}
          >
            <Text style={[styles.btnText, { color: theme.btnText }]}>
              Редактировать
            </Text>
          </Pressable>

          <Pressable
            style={[styles.btn, { backgroundColor: theme.dangerBg }]}
            onPress={confirmDelete}
            disabled={deleting}
          >
            <Text style={[styles.btnText, { color: theme.dangerText }]}>
              {deleting ? 'Удаление...' : 'Удалить'}
            </Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: { flexGrow: 1, padding: 16, gap: 12, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '700' },
  datesBox: { gap: 2 },
  date: { fontSize: 12, color: '#888' },
  content: { fontSize: 16, lineHeight: 24, color: '#222' },
  error: { color: '#c00', marginBottom: 12, textAlign: 'center' },
  footer: { flexDirection: 'row', gap: 10, marginTop: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#444' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    minHeight: 160,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  btn: {
    backgroundColor: '#111',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  btnText: { color: '#fff', fontWeight: '600' },
  cancelBtn: { backgroundColor: '#e4e4e7' },
  cancelBtnText: { color: '#111', fontWeight: '600' },
  deleteBtn: { backgroundColor: '#dc2626' },
});
