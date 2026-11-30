import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

// Заглушка вкладки до лабы useState (пара 3).
export default function PlaceholderScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Скоро: useState</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  text: { fontSize: 18, color: colors.textSecondary },
});
