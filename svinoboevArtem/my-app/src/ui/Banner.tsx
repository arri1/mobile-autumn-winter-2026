import { Pressable, Text, View } from 'react-native';
import { makeStyles, radius, space, type } from '../theme';

type BannerProps = {
  title: string;
  description?: string;
  action?: { label: string; onPress: () => void };
};

// Сообщение об ошибке прямо на экране, без всплывающего окна.
export function Banner({ title, description, action }: BannerProps) {
  const styles = useStyles();
  return (
    <View style={styles.banner} accessibilityLiveRegion="polite">
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        {description !== undefined && <Text style={styles.description}>{description}</Text>}
      </View>
      {action && (
        <Pressable accessibilityRole="button" hitSlop={12} onPress={action.onPress}>
          <Text style={styles.action}>{action.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.container,
    backgroundColor: c.errorMuted,
  },
  texts: { flex: 1, gap: 2 },
  title: { ...type.body, fontSize: 15, lineHeight: 20, fontWeight: '600', color: c.errorText },
  description: { ...type.small, color: c.text },
  action: { ...type.label, fontSize: 15, fontWeight: '600', color: c.text },
}));
