import { useAuthStore } from '../store/authStore';
import { useSettingsStore } from '../store/settingsStore';
import { Button, Item, Screen, Section, SegmentedControl } from '../ui';

const LABS = [
  ['Welcome и вкладки', 'Пара 2'],
  ['useState, TextInput, useEffect', 'Пара 3'],
  ['Список постов и один пост', 'Пара 3'],
  ['Создание поста', 'Пара 4'],
  ['Правка и удаление', 'Пара 5'],
  ['Чат с Llama на телефоне', 'Пара 6'],
  ['Вход и посты на Zustand', 'Пара 7'],
];

export default function AboutScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  return (
    <Screen>
      <Section isPadded={false}>
        <Item label="Свинобоев Артем Альбертович" description="ИВТ-23-2, СВФУ" hasDivider />
        <Item label="batteryofsprunk@gmail.com" description="Почта" />
      </Section>
      <Section title="Тема">
        <SegmentedControl
          label="Тема"
          value={theme}
          onChange={setTheme}
          options={[
            { value: 'auto', label: 'Авто' },
            { value: 'light', label: 'Светлая' },
            { value: 'dark', label: 'Тёмная' },
          ]}
        />
      </Section>
      <Section title="Что сделано" isPadded={false}>
        {LABS.map(([title, pair], i) => (
          <Item key={title} label={title} description={pair} hasDivider={i < LABS.length - 1} />
        ))}
      </Section>
      <Section title="Аккаунт" isPadded={false}>
        <Item label={user?.email ?? ''} description="Вошёл как" />
      </Section>
      <Button label="Выйти" variant="secondary" onPress={logout} />
    </Screen>
  );
}
