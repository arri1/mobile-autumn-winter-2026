import { Text, View } from 'react-native';
import { ui } from '../ui';

export default function ChatScreen() {
  return (
    <View style={ui.page}>
      <Text style={ui.title}>Локальный чат</Text>
      <Text style={ui.caption}>Откройте приложение в нативной сборке iOS или Android. В браузере модель Llama недоступна.</Text>
    </View>
  );
}
