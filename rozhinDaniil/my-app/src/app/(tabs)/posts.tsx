import { router, useNavigation, useFocusEffect } from 'expo-router';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList, TextInput,
  ActivityIndicator,
  Pressable,
  StyleSheet,
} from 'react-native';
import { getPosts, Post } from '../../api';
import { colors, fonts, radius, spacing } from '../../theme';

export default function PostsScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const results = posts.filter(item => [item.title, item.content].some(text => text.toLowerCase().includes(term)));
  const navigation = useNavigation();

  async function load(showSpinner = false) {
    if (showSpinner) setLoading(true);
    setError(null);
    try {
      const data = await getPosts();
      setPosts(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось загрузить');
    } finally {
      setLoading(false);
    }
  }

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Создать новый пост"
          onPress={() => router.push('/editor')}
          style={({ pressed }) => [
            styles.headerButton,
            pressed && styles.headerButtonPressed,
          ]}
        >
          <Text style={styles.headerButtonText}>Новый</Text>
        </Pressable>
      ),
    });
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Загрузка постов...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Pressable
          accessibilityRole="button"
          style={styles.button}
          onPress={() => load(true)}
        >
          <Text style={styles.buttonText}>Повторить</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={results}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <TextInput value={query} onChangeText={setQuery}
          accessibilityLabel="Поиск по постам" placeholder="Поиск по заголовку и тексту"
          placeholderTextColor={colors.textSoft} style={styles.search}
          clearButtonMode="while-editing" returnKeyType="search" />
      }
      keyExtractor={item => String(item.id)}
      contentContainerStyle={[
        styles.list,
        results.length === 0 && styles.listEmpty,
      ]}
      ListEmptyComponent={
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>{term ? 'Ничего не найдено' : 'Постов пока нет'}</Text>
          <Text style={styles.emptyHint}>
            {term ? 'Попробуйте другой запрос.' : 'Нажмите «Новый», чтобы создать первый пост.'}
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Открыть пост ${item.title}`}
          style={({ pressed }) => [
            styles.card,
            pressed && styles.cardPressed,
          ]}
          onPress={() => router.push({ pathname: '/post', params: { id: item.id } })}
        >
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.content} numberOfLines={3}>
            {item.content}
          </Text>
          <Text style={styles.date}>
            {new Date(item.created_at).toLocaleString('ru-RU')}
          </Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  search: { backgroundColor: colors.surface, minHeight: 48, paddingHorizontal: spacing.lg,
    color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, fontSize: 15 },
  headerButton: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  headerButtonPressed: {
    opacity: 0.6,
  },
  headerButtonText: {
    fontWeight: '600',
    fontSize: 14,
    color: colors.primary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: spacing.md,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textMuted,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  listEmpty: { flexGrow: 1 },
  card: {
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  title: {
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  content: {
    marginTop: 6,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
  date: {
    marginTop: spacing.md,
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textSoft,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontWeight: '700',
    fontSize: 18,
    color: colors.text,
  },
  emptyHint: {
    marginTop: spacing.xs,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textMuted,
  },
  error: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.danger,
  },
  button: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  buttonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 15,
  },
});
