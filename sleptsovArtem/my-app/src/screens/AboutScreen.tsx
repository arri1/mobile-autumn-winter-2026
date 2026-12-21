import { useSettingsStore } from '../store/settingsStore';
import { countMine, usePostsStore } from '../store/postsStore';
import React from 'react';
import { ScrollView, Switch, Alert, View, Text, StyleSheet, Pressable } from 'react-native';
import { useColors, Palette, fonts, radius, spacing } from '../theme';
import { useAuthStore } from '../store/authStore';

export default function AboutScreen() {
  const colors = useColors();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const user = useAuthStore(s => s.user);
  const signOut = useAuthStore(s => s.signOut);
  const dark = useSettingsStore(s => s.dark);
  const setDark = useSettingsStore(s => s.setDark);
  const count = usePostsStore(s => user && countMine(s, user.id));
  const loaded = usePostsStore(s => s.loaded);
  const error = usePostsStore(s => s.error);
  const load = usePostsStore(s => s.fetchPosts);

  React.useEffect(() => {
    if (!loaded) void load();
  }, [loaded, load]);

  if (!user) {
    return null;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.title}>О приложении</Text>
          <Text style={styles.description}>
            Учебный проект по мобильной разработке на React Native и Expo.
          </Text>

          <View style={styles.divider} />

          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Выполнил</Text>
            <Text style={styles.metaValue}>Слепцов Артём</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Группа</Text>
            <Text style={styles.metaValue}>Б-ФИИТ-23</Text>
          </View>
        </View>

        <View style={[styles.card, styles.accountCard]}>
          <Text style={styles.accountTitle}>Аккаунт</Text>
          <Text style={styles.email}>{user.email}</Text>

          <View style={styles.metaRow}>
            <Text style={styles.metaValue}>Мои посты</Text>
            <Text style={styles.metaValue}>{loaded ? count : error ? '—' : '…'}</Text>
          </View>
          <View style={[styles.metaRow, { alignItems: 'center' }]}>
            <Text style={styles.metaValue}>Тёмная тема</Text>
            <Switch accessibilityLabel="Тёмная тема" value={dark} onValueChange={setDark}
              trackColor={{ true: colors.primary, false: colors.surfaceStrong }} />
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Выйти из аккаунта"
            onPress={() => signOut().catch(() => Alert.alert('Не удалось стереть сессию на устройстве'))}
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && styles.logoutPressed,
            ]}
          >
            <Text style={styles.logoutText}>Выйти</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  content: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
  },
  card: {
    width: '100%',
    padding: 18,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  accountCard: {
    marginTop: spacing.md,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.3,
    color: colors.text,
  },
  description: {
    marginTop: spacing.sm,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    color: colors.textMuted,
  },
  divider: {
    height: 1,
    marginVertical: spacing.lg,
    backgroundColor: colors.border,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: 10,
  },
  metaLabel: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  metaValue: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.text,
  },
  accountTitle: {
    marginBottom: 10,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 21,
    color: colors.text,
  },
  email: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.text,
  },
  logoutButton: {
    alignSelf: 'flex-start',
    marginTop: 14,
    paddingVertical: spacing.xs,
  },
  logoutPressed: {
    opacity: 0.6,
  },
  logoutText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.primary,
  },
});
