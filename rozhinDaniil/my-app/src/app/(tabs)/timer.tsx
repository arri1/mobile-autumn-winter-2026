import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export default function TimerScreen() {
  const [seconds, setSeconds] = useState(0);

  const [running, setRunning] = useState(true);
  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setSeconds(current => current + 1);
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [running]);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.caption}>Прошло времени</Text>

        <View style={styles.timerRow}>
          <Text style={styles.timer} allowFontScaling={false}>
            {seconds}
          </Text>
          <Text style={styles.unit}>сек</Text>
        </View>
        <View style={{flexDirection:'row', gap: 24}}>
          <Pressable hitSlop={10} onPress={() => setRunning(v => !v)}>
            <Text style={{color:colors.primary,fontWeight:'700'}}>{running ? 'Пауза' : 'Продолжить'}</Text>
          </Pressable>
          <Pressable hitSlop={10} onPress={() => {setRunning(false); setSeconds(0)}}>
            <Text style={{color:colors.textMuted}}>Сбросить</Text>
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
  caption: {
    fontWeight: '600',
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  timer: {
    fontWeight: '800',
    fontSize: 68,
    lineHeight: 80,
    color: colors.primary,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  },
  unit: {
    marginBottom: spacing.md,
    fontWeight: '600',
    fontSize: 16,
    color: colors.textMuted,
  },
});
