import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { makeStyles, radius, space, type } from '../theme';

type SectionProps = {
  title?: string;
  children: ReactNode;
  isPadded?: boolean; // у списка строк отступы свои, поэтому там false
};

// Белый блок с подписью сверху.
export function Section({ title, children, isPadded = true }: SectionProps) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      {title !== undefined && (
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
      )}
      <View style={[styles.card, isPadded && styles.padded]}>{children}</View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  section: { gap: space.sm },
  title: { ...type.label, fontWeight: '600', color: c.text },
  card: { backgroundColor: c.surface, borderRadius: radius.container, overflow: 'hidden' },
  padded: { padding: space.lg, gap: space.md },
}));
