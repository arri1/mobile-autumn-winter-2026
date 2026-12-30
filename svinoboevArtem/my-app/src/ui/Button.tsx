import { ActivityIndicator, Pressable, Text } from 'react-native';
import { makeStyles, radius, type, useColors } from '../theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  isDisabled?: boolean;
  isLoading?: boolean;
};

export function Button({ label, onPress, variant = 'primary', isDisabled, isLoading }: ButtonProps) {
  const styles = useStyles();
  const c = useColors();
  const off = isDisabled || isLoading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: !!isLoading }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.base, styles[variant], off && styles.off, pressed && styles.pressed]}
    >
      {isLoading ? (
        <ActivityIndicator color={variant === 'primary' ? c.onAccent : c.text} />
      ) : (
        <Text style={[styles.text, styles[`${variant}Text`]]}>{label}</Text>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  base: {
    minHeight: 48,
    minWidth: 48,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.element,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: c.accent },
  secondary: { backgroundColor: c.neutral },
  ghost: {},
  destructive: { backgroundColor: c.errorMuted },
  off: { opacity: 0.45 },
  pressed: { opacity: 0.7 },
  text: { ...type.label, fontWeight: '600', textAlign: 'center' },
  primaryText: { color: c.onAccent },
  secondaryText: { color: c.text },
  ghostText: { color: c.accentText },
  destructiveText: { color: c.errorText },
}));
