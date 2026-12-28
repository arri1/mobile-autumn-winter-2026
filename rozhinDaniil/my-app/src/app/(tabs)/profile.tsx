import { useAuthStore } from '../../store/authStore';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors, fonts, radius, shadows, spacing } from '../../theme';

export default function NameScreen() {
  const name = useAuthStore(s => s.user?.name ?? '');
  const setName = useAuthStore(s => s.setName);
  const [focused, setFocused] = useState(false);

  const trimmedName = name.trim();

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.label}>Как тебя зовут?</Text>

          <TextInput
            style={[styles.input, focused && styles.inputFocused]}
            maxLength={48}
            value={name}
            onChangeText={setName}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Введи имя"
            placeholderTextColor={colors.textSoft}
            selectionColor={colors.primary}
            autoCapitalize="words"
            returnKeyType="done"
          />

          <Text style={styles.hello}>
            {trimmedName ? `Привет, ${trimmedName}!` : 'Привет!'}
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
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
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  label: {
    fontWeight: '600',
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  input: {
    minHeight: 50,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    outlineWidth: 0,
  },
  inputFocused: {
    borderColor: colors.primary,
  },
  hello: {
    marginTop: spacing.xl,
    fontWeight: '800',
    fontSize: 28,
    lineHeight: 34,
    color: colors.primary,
  },
});
