import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, fonts, radius, spacing } from '../theme';
import { useAuth } from '../auth/AuthContext';

export default function AboutScreen() {
  const { user, signOut } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <View style={styles.container}>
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

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Выйти из аккаунта"
            onPress={signOut}
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && styles.logoutPressed,
            ]}
          >
            <Text style={styles.logoutText}>Выйти</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
