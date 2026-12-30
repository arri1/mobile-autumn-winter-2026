import { View, StyleSheet } from 'react-native';

type Props = {
  color: string;
  size?: number;
};

export default function TabIcon({ color, size = 14 }: Props) {
  return (
    <View
      style={[
        styles.triangle,
        {
          borderLeftWidth: size * 0.6,
          borderRightWidth: size * 0.6,
          borderBottomWidth: size,
          borderBottomColor: color,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  triangle: {
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderStyle: 'solid',
  },
});