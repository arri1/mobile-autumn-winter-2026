import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from "../src/store/authStore";
import { usePostsStore } from '../src/store/postsStore';
import { useAppTheme } from '../theme/useAppTheme';

export default function PostsScreen() {
  // Селекторы authStore
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const logout = useAuthStore((state) => state.logout);

  // Селекторы postsStore
  const posts = usePostsStore((state) => state.posts);
  const myLocalIds = usePostsStore((state) => state.myLocalIds);
  const loading = usePostsStore((state) => state.loading);
  const error = usePostsStore((state) => state.error);
  const fetchPosts = usePostsStore((state) => state.fetchPosts);
  const addPost = usePostsStore((state) => state.addPost);

  const [onlyMine, setOnlyMine] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Состояния модального окна создания
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [creating, setCreating] = useState(false);

  const navigation = useNavigation<any>();
  const theme = useAppTheme();

  // Загружаем посты при первом открытии экрана
  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const visiblePosts = useMemo(() => {
    if (!onlyMine) return posts;
    if (!token || !user) return [];
    return posts.filter((item) => myLocalIds.includes(item.id));
  }, [onlyMine, posts, token, user, myLocalIds]);

  async function handleCreate() {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Ошибка', 'Заполните заголовок и текст поста');
      return;
    }

    setCreating(true);
    try {
      await addPost({
        title: title.trim(),
        content: content.trim(),
      });
      setTitle('');
      setContent('');
      setModalVisible(false);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Не удалось создать пост';
      if (msg.includes('авторизованы') || msg.includes('Сессия истекла')) {
        setModalVisible(false);
        Alert.alert('Требуется вход', msg, [
          { text: 'ОК', onPress: () => logout() },
        ]);
      } else {
        Alert.alert('Ошибка', msg);
      }
    } finally {
      setCreating(false);
    }
  }

  if (loading && posts.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error && posts.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Pressable style={styles.btn} onPress={() => fetchPosts()}>
          <Text style={styles.btnText}>Повторить</Text>
        </Pressable>
      </View>
    );
  }

   return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <FlatList
        style={{ backgroundColor: theme.bg }}
        refreshing={refreshing}
        onRefresh={async () => {
          setRefreshing(true);
          await fetchPosts(true);
          setRefreshing(false);
        }}
        data={visiblePosts}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Pressable
              style={[styles.createBtn, { backgroundColor: theme.btnBg }]}
              onPress={() => setModalVisible(true)}
            >
              <Text style={[styles.btnText, { color: theme.btnText }]}>
                + Новый пост
              </Text>
            </Pressable>

            <View style={[styles.filterRow, { backgroundColor: theme.card }]}>
              <Pressable
                style={[
                  styles.filterTab,
                  !onlyMine && { backgroundColor: theme.darkMode ? '#27272a' : '#111111' },
                ]}
                onPress={() => setOnlyMine(false)}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: !onlyMine ? theme.text : theme.muted },
                    !onlyMine && styles.filterTextActive,
                  ]}
                >
                  Все посты
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.filterTab,
                  onlyMine && { backgroundColor: theme.darkMode ? '#27272a' : '#111111' },
                ]}
                onPress={() => setOnlyMine(true)}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: onlyMine ? theme.text : theme.muted },
                    onlyMine && styles.filterTextActive,
                  ]}
                >
                  Только мои
                </Text>
              </Pressable>
            </View>

          </View>
        }
        ListEmptyComponent={
          <Text style={[styles.empty, { color: theme.text }]}>
            {onlyMine ? 'У вас пока нет своих постов' : 'Постов нет'}
          </Text>
        }
        renderItem={({ item }) => {
          const isEdited =
            item.updated_at &&
            Math.abs(
              new Date(item.updated_at).getTime() -
                new Date(item.created_at).getTime(),
            ) > 1000;

          return (
            <Pressable
              style={[styles.card, { backgroundColor: theme.card }]}
              onPress={() => navigation.navigate('PostView', { id: item.id })}
            >
              <Text style={[styles.title, { color: theme.text }]}>
                {item.title}
              </Text>
              <Text style={[styles.content, { color: theme.subtext }]}>
                {item.content}
              </Text>
              {item.created_at && (
                <Text style={[styles.date, { color: theme.muted }]}>
                  {new Date(item.created_at).toLocaleString('ru-RU')}
                  {isEdited ? ' (ред.)' : ''}
                </Text>
              )}
            </Pressable>
          );
        }}
      />

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Новый пост
            </Text>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              placeholder="Заголовок"
              placeholderTextColor={theme.muted}
              value={title}
              onChangeText={setTitle}
              editable={!creating}
            />

            <TextInput
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              placeholder="Текст поста"
              placeholderTextColor={theme.muted}
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
              editable={!creating}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.btn, { backgroundColor: theme.cancelBg }]}
                onPress={() => setModalVisible(false)}
                disabled={creating}
              >
                <Text style={[styles.cancelBtnText, { color: theme.text }]}>
                  Отмена
                </Text>
              </Pressable>

              <Pressable
                style={[styles.btn, { backgroundColor: theme.btnBg }]}
                onPress={handleCreate}
                disabled={creating}
              >
                <Text style={[styles.btnText, { color: theme.btnText }]}>
                  {creating ? 'Сохранение...' : 'Создать'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  list: { padding: 16, gap: 12 },
  headerBlock: { gap: 10, marginBottom: 4 },
  createBtn: {
    backgroundColor: '#111',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    backgroundColor: '#f4f4f5',
    borderRadius: 10,
    padding: 4,
    gap: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
  },
  filterTextActive: {
    fontWeight: '700',
  },
  card: { backgroundColor: '#f4f4f5', borderRadius: 12, padding: 14 },
  title: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
  content: { fontSize: 15, color: '#333' },
  date: { fontSize: 12, color: '#888', marginTop: 8 },
  error: { color: '#c00', marginBottom: 12, textAlign: 'center' },
  empty: { textAlign: 'center', color: '#888', marginTop: 40 },
  btn: {
    backgroundColor: '#111',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  btnText: { color: '#fff', fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
  },
  textArea: {
    height: 110,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 8,
  },
  cancelBtn: {
    backgroundColor: '#e4e4e7',
  },
  cancelBtnText: {
    color: '#111',
    fontWeight: '600',
  },
});
