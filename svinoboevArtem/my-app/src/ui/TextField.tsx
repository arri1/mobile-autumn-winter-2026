import type { Ref } from 'react';
import { Text, TextInput, View, type TextInputProps } from 'react-native';
import { makeStyles, radius, space, type, useColors } from '../theme';

type TextFieldProps = Omit<TextInputProps, 'onChange' | 'onChangeText' | 'style'> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  isLabelHidden?: boolean;
  description?: string;
  error?: string;
  ref?: Ref<TextInput>;
};

// Поле с подписью. Текст хранит экран: value сюда, onChange обратно.
export function TextField(props: TextFieldProps) {
  const { label, onChange, isLabelHidden, description, error, multiline, ...rest } = props;
  const styles = useStyles();
  const c = useColors();
  const note = error ?? description;
  return (
    <View style={styles.field}>
      {!isLabelHidden && <Text style={styles.label}>{label}</Text>}
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={note}
        placeholderTextColor={c.placeholder}
        selectionColor={c.accent}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        onChangeText={onChange}
        style={[styles.input, multiline && styles.multiline, error !== undefined && styles.invalid]}
        {...rest}
      />
      {note !== undefined && <Text style={[styles.note, error !== undefined && styles.error]}>{note}</Text>}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  field: { gap: space.sm },
  label: { ...type.label, color: c.text },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: c.borderControl,
    borderRadius: radius.element,
    backgroundColor: c.surface,
    fontSize: 16,
    color: c.text,
  },
  multiline: { minHeight: 180, lineHeight: 23 },
  invalid: { borderColor: c.error },
  note: { ...type.small, color: c.textSecondary },
  error: { color: c.errorText },
}));
