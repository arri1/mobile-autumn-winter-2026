import { Text, View } from 'react-native';
import { makeStyles, space, type } from '../theme';
import { Button } from './Button';

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: { label: string; onPress: () => void };
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  const styles = useStyles();
  return (
    <View style={styles.box}>
      <Text style={styles.title}>{title}</Text>
      {description !== undefined && <Text style={styles.description}>{description}</Text>}
      {action && <Button label={action.label} variant="secondary" onPress={action.onPress} />}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  box: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl, gap: space.md },
  title: { ...type.heading, color: c.text, textAlign: 'center' },
  description: { ...type.body, color: c.textSecondary, textAlign: 'center' },
}));
