import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, shadows, spacing } from '../theme';

const CounterScreen = () => {
  const [count, setCount] = useState(0);
  const isZero = count === 0;

  const handleIncrement = () => {
    setCount(current => current + 1);
  };

  const handleDecrement = () => {
    setCount(current => Math.max(0, current - 1));
  };

  const handleReset = () => {
    setCount(0);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.caption}>Текущее значение</Text>
          <Text style={styles.count} allowFontScaling={false}>
            {count}
          </Text>

          <View style={styles.controls}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Уменьшить значение"
              onPress={handleDecrement}
              disabled={isZero}
              style={({ pressed }) => [
                styles.circle,
                styles.minusButton,
                isZero && styles.disabled,
                pressed && !isZero && styles.pressed,
              ]}
            >
              <Ionicons name="remove" size={30} color={colors.text} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Увеличить значение"
              onPress={handleIncrement}
              style={({ pressed }) => [
                styles.circle,
                styles.plusButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="add" size={30} color={colors.white} />
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Сбросить счётчик"
            onPress={handleReset}
            disabled={isZero}
            style={({ pressed }) => [
              styles.resetButton,
              isZero && styles.disabled,
              pressed && !isZero && styles.resetPressed,
            ]}
          >
            <Text style={styles.resetText}>Сбросить</Text>
          </Pressable>
        </View>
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
    maxWidth: 420,
    alignSelf: 'center',
  },
  card: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  caption: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  count: {
    fontFamily: fonts.extraBold,
    fontSize: 88,
    lineHeight: 104,
    color: colors.text,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
    marginTop: spacing.sm,
  },
  circle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  minusButton: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  plusButton: {
    backgroundColor: colors.primary,
    ...shadows.floating,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.94 }],
  },
  disabled: {
    opacity: 0.35,
  },
  resetButton: {
    width: '100%',
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  resetPressed: {
    opacity: 0.9,
    backgroundColor: colors.surfaceMuted,
  },
  resetText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.primary,
  },
});

export default CounterScreen;
