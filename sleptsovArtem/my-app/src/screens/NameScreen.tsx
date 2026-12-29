import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useColors, Palette, fonts, radius, spacing } from '../theme';

export default function NameScreen() {
  const colors = useColors();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const [name, setName] = useState('');
  const [focused, setFocused] = useState(false);

  const trimmedName = name.trim();

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.label}>Как тебя зовут?</Text>

          <TextInput
            style={[styles.input, focused && styles.inputFocused]}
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

const makeStyles = (colors: Palette) => StyleSheet.create({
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
  content: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
  },
  label: {
    marginBottom: 6,
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textMuted,
  },
  input: {
    minHeight: 46,
    paddingHorizontal: spacing.md,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
  },
  inputFocused: {
    borderColor: colors.primary,
  },
  hello: {
    marginTop: spacing.xxl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    fontFamily: fonts.bold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.3,
    color: colors.text,
  },
});
