import { useState } from 'react';
import { Text } from 'react-native';
import { makeStyles, type } from '../theme';
import { Screen, TextField } from '../ui';

const MAX = 40;

// Лаба TextInput: controlled-поле (value + onChangeText). Спека: SPECS/lab-textinput.md
export default function NameScreen() {
  const styles = useStyles();
  const [name, setName] = useState('');
  const trimmed = name.trim();

  return (
    <Screen>
      <TextField
        label="Как тебя зовут?"
        value={name}
        onChange={setName}
        placeholder="Имя"
        description={`${name.length} из ${MAX}`}
        autoCapitalize="words"
        autoCorrect={false}
        returnKeyType="done"
        maxLength={MAX}
      />
      <Text style={styles.hello}>{trimmed ? `Привет, ${trimmed}!` : 'Привет!'}</Text>
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  hello: { ...type.title, color: c.text },
}));
