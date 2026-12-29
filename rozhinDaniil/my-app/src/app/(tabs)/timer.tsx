import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export default function TimerScreen() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const start = useRef(0);
  const seconds = Math.floor(elapsed / 1000);
  const clock = [Math.floor(seconds / 60), seconds % 60]
    .map(value => String(value).padStart(2, '0')).join(':');

  useEffect(() => {
    if (!running) return;
    if (!start.current) start.current = Date.now();
    const interval = setInterval(() => setElapsed(Date.now() - start.current), 250);
    return () => clearInterval(interval);
  }, [running]);

  function toggle() {
    if (running) setElapsed(Date.now() - start.current);
    else start.current = Date.now() - elapsed;
    setRunning(!running);
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.caption}>Прошло времени</Text>

        <View style={styles.timerRow}>
          <Text style={styles.timer} numberOfLines={1} adjustsFontSizeToFit>
            {clock}
          </Text>

        </View>
        <View style={{flexDirection:'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center'}}>
          <Pressable accessibilityRole="button" style={styles.action} onPress={toggle}>
            <Text style={{color:colors.primary,fontWeight:'700'}}>{running ? 'Пауза' : elapsed ? 'Продолжить' : 'Старт'}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" style={styles.action} onPress={() => { setRunning(false); setElapsed(0); }}>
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
    marginBottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  timer: {
    fontWeight: '800',
    fontSize: 56,
    lineHeight: 80,
    color: colors.primary,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  },
  action: {
    backgroundColor: colors.primarySoft, padding: spacing.md,
    borderRadius: radius.md, minHeight: 44, justifyContent: 'center',
  },
});
