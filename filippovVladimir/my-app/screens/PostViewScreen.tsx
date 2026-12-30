import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { isMine } from '../api';
import type { LabsStackParamList } from '../navigation/types';
import { usePostsStore } from '../store/postsStore';

type Props = NativeStackScreenProps<LabsStackParamList, 'PostView'>;

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('ru-RU');
}

export function PostViewScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [deleting, setDeleting] = useState(false);
  const post = usePostsStore((state) => state.posts.find((item) => item.id === id));
  const removePost = usePostsStore((state) => state.removePost);

  function confirmDelete() {
    Alert.alert(
      'Точно удалить?',
      'Пост будет удалён с общего учебного сервера для всех. Это действие нельзя отменить.',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setDeleting(true);
              try {
                await removePost(id);
                navigation.goBack();
              } catch (deleteError) {
                Alert.alert('Не удалось удалить пост', deleteError instanceof Error ? deleteError.message : 'Попробуй ещё раз.');
              } finally {
                setDeleting(false);
              }
            })();
          },
        },
      ],
    );
  }

  if (!post) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Не получилось открыть пост</Text>
        <Text style={styles.errorMessage}>Пост не найден</Text>
        <Pressable accessibilityRole="button" onPress={() => navigation.goBack()} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <Text style={styles.backButtonText}>Назад к списку</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>ПОСТ #{post.id}</Text>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.date}>Обновлён: {formatDate(post.updated_at)}</Text>
      <View style={styles.divider} />
      <Text style={styles.body}>{post.content}</Text>
      {isMine(post) ? (
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" disabled={deleting} onPress={() => navigation.navigate('PostEditor', { id })} style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}>
            <Text style={styles.editButtonText}>Редактировать</Text>
          </Pressable>
          <Pressable accessibilityRole="button" disabled={deleting} onPress={confirmDelete} style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
            {deleting ? (
              <View style={styles.deleting}>
                <ActivityIndicator color="#a13e35" />
                <Text style={styles.deleteButtonText}>Удаление…</Text>
              </View>
            ) : <Text style={styles.deleteButtonText}>Удалить</Text>}
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, backgroundColor: '#f7f5ee' },
  errorTitle: { color: '#202b26', fontSize: 19, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  errorMessage: { color: '#a13e35', fontSize: 14, lineHeight: 21, textAlign: 'center', marginBottom: 18 },
  backButton: { backgroundColor: '#176b57', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14 },
  backButtonText: { color: '#fffefa', fontWeight: '700' },
  pressed: { opacity: 0.75 },
  content: { padding: 24, backgroundColor: '#f7f5ee', flexGrow: 1 },
  eyebrow: { color: '#176b57', fontSize: 11, fontWeight: '800', letterSpacing: 1.3, marginBottom: 10 },
  title: { color: '#202b26', fontSize: 25, fontWeight: '800', lineHeight: 32 },
  date: { color: '#8a908a', fontSize: 12, marginTop: 12 },
  divider: { height: 1, backgroundColor: '#e2dfd4', marginVertical: 20 },
  body: { color: '#404a44', fontSize: 16, lineHeight: 26 },
  actions: { gap: 10, marginTop: 28 },
  editButton: { minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: '#176b57' },
  editButtonText: { color: '#fffefa', fontSize: 15, fontWeight: '700' },
  deleteButton: { minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 15, borderWidth: 1, borderColor: '#dfb9b4', backgroundColor: '#fffefa' },
  deleteButtonText: { color: '#a13e35', fontSize: 15, fontWeight: '700' },
  deleting: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});