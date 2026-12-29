import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { makeStyles, space } from '../theme';

// Общая рамка экрана: прокрутка, поля и место под клавиатуру.
export function Screen({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {children}
    </ScrollView>
  );
}

const useStyles = makeStyles((c) => ({
  flex: { flex: 1, backgroundColor: c.body },
  content: { flexGrow: 1, padding: space.lg, gap: space.xl },
}));
