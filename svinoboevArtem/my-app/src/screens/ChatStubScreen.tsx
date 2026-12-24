import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

// Вместо чата в Expo Go: там нет нативного модуля llama.rn
export default function ChatStubScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Чат работает только в нативной сборке: npx expo run:ios</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  text: { fontSize: 16, textAlign: 'center', color: colors.textSecondary },
});
