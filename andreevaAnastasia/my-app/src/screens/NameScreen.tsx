import { useAuthStore } from '../store/authStore';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function NameScreen() {
  const name = useAuthStore(s => s.user?.name ?? '');
  const setName = useAuthStore(s => s.setName);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <Text style={styles.label}>Как тебя зовут?</Text>
        <TextInput
          style={styles.input}
          maxLength={40} value={name}
          onChangeText={setName}
          placeholder="Имя"
          autoCapitalize="words"
        />
        <Text style={styles.hello}>
          {name.trim() ? `Привет, ${name.trim()}!` : 'Привет!'}
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1, width: '100%', maxWidth: 468, alignSelf: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  label: {
    fontSize: 18,
    marginBottom: 8,
    color: '#111',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  hello: {
    fontSize: 22,
    fontWeight: '600',
    color: '#111',
  },
});
