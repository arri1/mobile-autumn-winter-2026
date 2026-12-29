import { useAuthStore } from '../../store/authStore';
import { router } from 'expo-router';
import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, shadows, spacing } from '../../theme';

const WelcomeScreen = () => {
  const name = useAuthStore(s => s.user?.name ?? '');
  const handleStart = () => {
    router.navigate('/profile');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{name.trim() ? 'Привет, ' + name.trim() + '!' : 'my-app'}</Text>
        <Text style={styles.subtitle}>
          Учебный проект по мобильной разработке на React Native и Expo.
        </Text>
        <Text style={styles.author}>Рожин Даниил · Б-ФИИТ-23</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={name.trim() ? 'Изменить имя' : 'Начать'}
          onPress={handleStart}
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.buttonText}>{name.trim() ? 'Изменить имя' : 'Начать'}</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.white} />
        </Pressable>
      </View>
    </View>
  );
};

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
  title: {
    fontWeight: '800',
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -1,
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.md,
    maxWidth: 340,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textMuted,
  },
  author: {
    marginTop: spacing.sm,
    fontWeight: '600',
    fontSize: 13,
    color: colors.textSoft,
  },
  button: {
    marginTop: spacing.xxl,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    ...shadows.floating,
  },
  buttonPressed: {
    backgroundColor: colors.primaryPressed,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontWeight: '600',
    fontSize: 16,
    color: colors.white,
  },
});

export default WelcomeScreen;
