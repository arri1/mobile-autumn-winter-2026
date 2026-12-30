import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { makeStyles, space, type, useColors } from '../theme';

type ItemProps = {
  label: string;
  description?: string;
  icon?: ComponentProps<typeof Ionicons>['name'];
  end?: ReactNode; // что стоит справа
  hasDivider?: boolean;
  onPress?: () => void;
};

// Строка списка. Если её можно нажать, справа появляется стрелка.
export function Item({ label, description, icon, end, hasDivider, onPress }: ItemProps) {
  const styles = useStyles();
  const c = useColors();
  const row = (
    <>
      {icon && <Ionicons name={icon} size={22} color={c.textSecondary} />}
      <View style={[styles.main, hasDivider && styles.divider]}>
        <View style={styles.texts}>
          <Text style={styles.label}>{label}</Text>
          {description !== undefined && <Text style={styles.description}>{description}</Text>}
        </View>
        {end}
        {onPress && <Ionicons name="chevron-forward" size={18} color={c.disabled} />}
      </View>
    </>
  );
  if (!onPress) return <View style={styles.row}>{row}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {row}
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingLeft: space.lg },
  pressed: { backgroundColor: c.neutral },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 52,
    paddingVertical: space.md,
    paddingRight: space.lg,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: c.border },
  texts: { flex: 1, gap: 2 },
  label: { ...type.body, color: c.text },
  description: { ...type.small, color: c.textSecondary },
}));
