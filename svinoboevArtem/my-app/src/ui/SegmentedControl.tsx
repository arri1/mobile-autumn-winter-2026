import { Pressable, Text, View } from 'react-native';
import { makeStyles, radius, type } from '../theme';

type SegmentedControlProps<T extends string> = {
  label: string; // для VoiceOver
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  isDisabled?: boolean;
};

export function SegmentedControl<T extends string>(props: SegmentedControlProps<T>) {
  const { label, value, options, onChange, isDisabled } = props;
  const styles = useStyles();
  return (
    <View style={styles.track} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked, disabled: !!isDisabled }}
            disabled={isDisabled}
            onPress={() => onChange(option.value)}
            style={[styles.option, checked && styles.checked]}
          >
            <Text style={[styles.text, checked && styles.checkedText]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  track: { flexDirection: 'row', padding: 3, borderRadius: radius.element + 2, backgroundColor: c.neutral },
  option: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: radius.element,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: c.surface },
  text: { ...type.small, fontSize: 15, lineHeight: 20, textAlign: 'center', color: c.textSecondary },
  checkedText: { color: c.text, fontWeight: '600' },
}));
