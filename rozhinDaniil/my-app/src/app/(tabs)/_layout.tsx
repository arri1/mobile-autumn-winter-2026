import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { colors } from '../../theme';

const tabs = [
  ['home', 'Главная', 'home'],
  ['profile', 'Имя', 'person'],
  ['counter', 'Счётчик', 'add-circle'],
  ['timer', 'Таймер', 'timer'],
  ['posts', 'Посты', 'newspaper'],
  ['chat', 'Chat', 'chatbubbles'],
  ['about', 'О проекте', 'information-circle'],
] as const;

export default function TabLayout() {
  return (
    <Tabs initialRouteName="home" screenOptions={{ tabBarHideOnKeyboard: true, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.textMuted,
      headerTintColor: colors.text, headerShadowVisible: false, tabBarLabelStyle: {fontSize: 10} }}>
      {tabs.map(([name,title,icon]) => (
        <Tabs.Screen key={name} name={name} options={{
          title,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? icon : `${icon}-outline`} size={size} color={color} />
          ),
        }} />
      ))}
    </Tabs>
  );
}
