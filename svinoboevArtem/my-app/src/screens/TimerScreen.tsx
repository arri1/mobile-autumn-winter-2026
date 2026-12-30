import { useEffect, useState } from 'react';
import { ActivityIndicator, Text } from 'react-native';
import { makeStyles } from '../theme';
import { Item, Screen, Section } from '../ui';

// Лаба useEffect, оба варианта из задания. Спека: SPECS/lab-useeffect.md
export default function TimerScreen() {
  const styles = useStyles();

  // Вариант 1: секунды с момента открытия экрана.
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    // cleanup: без него интервал продолжит тикать после размонтирования экрана
    return () => clearInterval(id);
  }, []);

  // Вариант 2: «загрузка» через setTimeout → три фейковых пункта.
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    const id = setTimeout(() => {
      setItems(['Первый пункт', 'Второй пункт', 'Третий пункт']);
      setLoading(false);
    }, 1500);
    // если уйти с экрана раньше 1,5 с, setState не вызовется на размонтированном компоненте
    return () => clearTimeout(id);
  }, []);

  return (
    <Screen>
      <Section title="Секунд на экране">
        <Text style={styles.value}>{seconds}</Text>
      </Section>
      <Section title="Загрузка списка" isPadded={loading}>
        {loading ? (
          <ActivityIndicator accessibilityLabel="Загрузка" />
        ) : (
          items.map((item, i) => <Item key={item} label={item} hasDivider={i < items.length - 1} />)
        )}
      </Section>
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  value: { fontSize: 56, fontWeight: '700', fontVariant: ['tabular-nums'], color: c.text },
}));
