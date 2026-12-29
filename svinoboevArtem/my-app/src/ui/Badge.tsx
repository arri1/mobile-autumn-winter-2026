import { Text } from 'react-native';
import { makeStyles, type } from '../theme';

export function Badge({ label }: { label: string }) {
  return <Text style={useStyles().badge}>{label}</Text>;
}

const useStyles = makeStyles((c) => ({
  badge: {
    ...type.small,
    fontWeight: '600',
    color: c.accentText,
    backgroundColor: c.accentMuted,
    borderRadius: 4,
    paddingHorizontal: 6,
    overflow: 'hidden',
  },
}));
