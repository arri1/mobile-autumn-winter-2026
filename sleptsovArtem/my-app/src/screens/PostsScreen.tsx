import React, { useEffect, useLayoutEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  StyleSheet,
} from 'react-native';
import { usePostsStore } from '../store/postsStore';
import { useNavigation } from '@react-navigation/native';
import { useColors, Palette, fonts, radius, spacing } from '../theme';

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function formatPostDate(value: string) {
  const date = new Date(value);
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)} · ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function postsCountLabel(count: number) {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return `${count} запись`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
    return `${count} записи`;
  }
  return `${count} записей`;
}

export default function PostsScreen() {
  const colors = useColors();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const posts = usePostsStore(s => s.posts);
  const loading = usePostsStore(s => s.loading);
  const loaded = usePostsStore(s => s.loaded);
  const error = usePostsStore(s => s.error);
  const load = usePostsStore(s => s.fetchPosts);
  const navigation = useNavigation<any>();

  useEffect(() => {
    if (!loaded) void load();
  }, [loaded, load]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Создать новый пост"
          disabled={!loaded}
          onPress={() => navigation.navigate('CreatePost')}
          style={({ pressed }) => [
            styles.headerButton,
            pressed && styles.headerButtonPressed,
          ]}
        >
          <Text style={styles.headerButtonText}>Новый</Text>
        </Pressable>
      ),
    });
  }, [navigation, styles, loaded]);

  if (!loaded && !error) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Загрузка постов...</Text>
      </View>
    );
  }

  if (error && !posts.length) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Pressable
          accessibilityRole="button"
          style={styles.button}
          onPress={load}
        >
          <Text style={styles.buttonText}>Повторить</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={posts}
      refreshing={loading}
      onRefresh={load}
      keyExtractor={item => String(item.id)}
      contentContainerStyle={[
        styles.list,
        posts.length === 0 && styles.listEmpty,
      ]}
      ListHeaderComponent={
        error ? <Text style={styles.error}>{error}</Text> : posts.length > 0 ? (
          <Text style={styles.count}>{postsCountLabel(posts.length)}</Text>
        ) : undefined
      }
      ListEmptyComponent={
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>Постов пока нет</Text>
          <Text style={styles.emptyHint}>
            Нажми «Новый» в правом верхнем углу, чтобы создать первый.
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
          onPress={() => navigation.navigate('PostView', { id: item.id })}
        >
          <View style={styles.cardTop}>
            <Text style={styles.title} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.date}>{formatPostDate(item.created_at)}</Text>
          </View>
          <Text style={styles.content} numberOfLines={2}>
            {item.content}
          </Text>
        </Pressable>
      )}
    />
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  headerButton: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  headerButtonPressed: {
    opacity: 0.6,
  },
  headerButtonText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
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
    gap: 10,
    paddingBottom: spacing.xxl,
  },
  listEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  count: {
    marginBottom: 10,
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
  },
  card: {
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  date: {
    flexShrink: 0,
    marginTop: 1,
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.textSoft,
  },
  content: {
    marginTop: 5,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontFamily: fonts.bold,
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
    color: colors.onPrimary,
    fontFamily: fonts.semibold,
    fontSize: 15,
  },
});
