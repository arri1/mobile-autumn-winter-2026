import React from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { useColors, Palette, fonts, radius, spacing } from '../theme';

const WelcomeScreen = () => {
  const colors = useColors();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const handleStart = () => {
    Alert.alert('my-app', 'Вы нажали кнопку');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>my-app</Text>
        <Text style={styles.subtitle}>
          Учебный проект на React Native и Expo.
        </Text>

        <View style={styles.authorBlock}>
          <Text style={styles.author}>Слепцов Артём</Text>
          <Text style={styles.group}>Б-ФИИТ-23</Text>
        </View>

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
        </Pressable>
      </View>
    </View>
  );
};

const makeStyles = (colors: Palette) => StyleSheet.create({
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
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.5,
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.md,
    maxWidth: 280,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 24,
    color: colors.textMuted,
  },
  authorBlock: {
    marginTop: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  author: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.text,
  },
  group: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  button: {
    marginTop: spacing.xl,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  buttonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  buttonText: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.onPrimary,
  },
});

export default WelcomeScreen;
