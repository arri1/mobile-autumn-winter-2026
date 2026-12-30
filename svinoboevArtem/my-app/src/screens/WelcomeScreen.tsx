import { Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { TabParamList } from '../navigation/types';
import { makeStyles, space, type } from '../theme';
import { Button, Item, Screen, Section } from '../ui';

// Спека: SPECS/lab-welcome.md
export default function WelcomeScreen() {
  const styles = useStyles();
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();

  return (
    <Screen>
      <View style={styles.hello}>
        <Text style={styles.title}>Добро пожаловать</Text>
        <Text style={styles.text}>Свинобоев Артем, ИВТ-23-2</Text>
      </View>
      <Button label="Начать" onPress={() => navigation.navigate('Counter')} />
      <Section title="Лабы" isPadded={false}>
        <Item icon="add-circle-outline" label="Счётчик" description="useState" hasDivider onPress={() => navigation.navigate('Counter')} />
        <Item icon="create-outline" label="Имя" description="TextInput" hasDivider onPress={() => navigation.navigate('Name')} />
        <Item icon="timer-outline" label="Эффекты" description="useEffect" hasDivider onPress={() => navigation.navigate('Timer')} />
        <Item icon="newspaper-outline" label="Посты" description="fetch и Zustand" hasDivider onPress={() => navigation.navigate('Posts', { screen: 'PostsList' })} />
        <Item icon="chatbubbles-outline" label="Чат" description="Llama на телефоне" onPress={() => navigation.navigate('Chat')} />
      </Section>
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  hello: { gap: space.xs, paddingTop: space.lg },
  title: { ...type.title, color: c.text },
  text: { ...type.body, color: c.textSecondary },
}));
