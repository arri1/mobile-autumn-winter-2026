import React from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, shadows, spacing } from '../theme';

const WelcomeScreen = () => {
  const handleStart = () => {
    Alert.alert('my-app', 'Вы нажали кнопку');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>my-app</Text>
        <Text style={styles.subtitle}>
          Учебный проект по мобильной разработке на React Native и Expo.
        </Text>
        <Text style={styles.author}>Слепцов Артём · Б-ФИИТ-23</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Начать работу с приложением"
          onPress={handleStart}
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.buttonText}>Начать</Text>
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
    fontFamily: fonts.extraBold,
    fontSize: 46,
    lineHeight: 54,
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
    fontFamily: fonts.semibold,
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
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.white,
  },
});

export default WelcomeScreen;
