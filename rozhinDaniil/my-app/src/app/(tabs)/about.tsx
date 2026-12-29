import { useAuthStore } from '../../store/authStore';
import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { colors, fonts, radius, shadows, spacing } from '../../theme';

export default function AboutScreen() {
  const session = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>О приложении</Text>
        <Text style={styles.description}>
          Учебный проект по мобильной разработке на React Native и Expo.
        </Text>

        <View style={styles.divider} />

        <Text style={styles.label}>Выполнил</Text>
        <Text style={styles.author}>Рожин Даниил</Text>
        <Text style={styles.group}>Б-ФИИТ-23</Text>
        <View style={styles.divider} />
        <Text style={styles.label}>Аккаунт</Text>
        <Text style={styles.login}>{session?.login}</Text>
        <Pressable onPress={logout} accessibilityRole="button"
          style={({ pressed }) => [styles.logout, pressed && { opacity: 0.65 }]}>
          <Text style={styles.logoutText}>Выйти</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  card: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  login: { marginVertical: spacing.md, fontWeight: '600', color: colors.text, textAlign: 'center' },
  logout: { paddingVertical: 13, paddingHorizontal: 36, borderRadius: radius.md, backgroundColor: colors.primarySoft },
  logoutText: { color: colors.primary, fontWeight: '700' },
  title: {
    fontWeight: '700',
    fontSize: 22,
    color: colors.text,
  },
  description: {
    marginTop: spacing.sm,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xl,
  },
  label: {
    fontWeight: '600',
    fontSize: 10,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: colors.textSoft,
  },
  author: {
    marginTop: spacing.xs,
    fontWeight: '700',
    fontSize: 18,
    color: colors.text,
  },
  group: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
});
