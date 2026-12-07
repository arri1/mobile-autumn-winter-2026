import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Pressable,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getPost, deletePost, Post } from '../api';
import { colors, fonts, radius, spacing } from '../theme';

function confirmDelete(onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if ((globalThis as any).confirm('Удалить пост?')) onConfirm();
    return;
  }
  Alert.alert('Удалить пост?', 'Это действие нельзя отменить.', [
    { text: 'Отмена', style: 'cancel' },
    { text: 'Удалить', style: 'destructive', onPress: onConfirm },
  ]);
}

export default function PostViewScreen({ route, navigation }: any) {
  const id = route.params.id as number;

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      async function load() {
        setError(null);
        try {
          const data = await getPost(id);
          if (!cancelled) setPost(data);
        } catch (e) {
          if (!cancelled) {
            setError(e instanceof Error ? e.message : 'Не удалось загрузить');
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
      }

      load();

      return () => {
        cancelled = true;
      };
    }, [id])
  );

  function handleDelete() {
    confirmDelete(async () => {
      setDeleting(true);
      try {
        await deletePost(id);
        navigation.goBack();
      } catch (e) {
        setDeleting(false);
        const msg = e instanceof Error ? e.message : 'Не удалось удалить';
        if (Platform.OS === 'web') (globalThis as any).alert(msg);
        else Alert.alert('Ошибка', msg);
      }
    });
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !post) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error ?? 'Пост не найден'}</Text>
        <Pressable
          accessibilityRole="button"
          style={styles.button}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Назад</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
    >
      <View style={styles.card}>
        <Text style={styles.title}>{post.title}</Text>
        <Text style={styles.date}>
          {new Date(post.created_at).toLocaleString('ru-RU')}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.content}>{post.content}</Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.editButton,
            pressed && styles.pressed,
          ]}
          onPress={() => navigation.navigate('CreatePost', { post })}
          disabled={deleting}
        >
          <Text style={styles.buttonText}>Редактировать</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.deleteButton,
            pressed && styles.pressed,
            deleting && styles.disabled,
          ]}
          onPress={handleDelete}
          disabled={deleting}
        >
          {deleting ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.buttonText}>Удалить</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    paddingBottom: spacing.xxl,
    gap: 12,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  card: {
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 29,
    letterSpacing: -0.3,
    color: colors.text,
  },
  date: {
    marginTop: 4,
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textSoft,
  },
  divider: {
    height: 1,
    marginVertical: spacing.lg,
    backgroundColor: colors.border,
  },
  content: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 24,
    color: colors.text,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  editButton: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  deleteButton: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.danger,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.6,
  },
  button: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  buttonText: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: 14,
  },
  error: {
    marginBottom: spacing.lg,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.danger,
  },
});
