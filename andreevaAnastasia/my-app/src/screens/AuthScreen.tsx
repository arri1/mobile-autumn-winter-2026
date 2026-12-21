import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSession } from '../session';
import { Button, ui } from '../ui';

export default function AuthScreen() {
  const { enter } = useSession();
  const [signup, setSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    if (busy) return;
    if (signup && !name.trim()) return setError('Введите имя');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Проверьте адрес почты');
    if (!password || (signup && password.length < 6)) return setError(signup ? 'Нужно не менее 6 символов' : 'Введите пароль');
    if (signup && password !== repeat) return setError('Пароли не совпадают');
    setError('');
    setBusy(true);
    try {
      await enter(signup ? 'register' : 'login', email, password, signup ? name : '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Повторите попытку');
    } finally { setBusy(false); }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={ui.page} keyboardShouldPersistTaps="handled">
          <View style={ui.form}>
            <Text style={ui.caption}>Мобильная разработка · СВФУ</Text>
            <Text style={ui.title}>{signup ? 'Регистрация' : 'Вход'}</Text>
            <Text style={ui.caption}>Учебный сервер · HTTP без шифрования. Используйте отдельный учебный пароль.</Text>
            {signup && <View>
              <Text style={ui.label}>Имя</Text>
              <TextInput value={name} onChangeText={setName} maxLength={40} style={ui.input} editable={!busy} placeholder="Ваше имя" />
            </View>}
            <View>
              <Text style={ui.label}>Электронная почта</Text>
              <TextInput value={email} onChangeText={setEmail} style={ui.input} editable={!busy}
                autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="name@example.com" />
            </View>
            <View>
              <Text style={ui.label}>Пароль</Text>
              <View>
                <TextInput value={password} onChangeText={setPassword} secureTextEntry={!visible}
                  style={[ui.input, { paddingRight: 50 }]} editable={!busy} placeholder={signup ? 'Не менее 6 символов' : 'Введите пароль'}
                  onSubmitEditing={signup ? undefined : submit} />
                <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Скрыть пароль' : 'Показать пароль'}
                  onPress={() => setVisible(!visible)} style={{ position: 'absolute', right: 0, padding: 13 }}>
                  <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={22} color="#444" />
                </Pressable>
              </View>
            </View>
            {signup && <View>
              <Text style={ui.label}>Повторите пароль</Text>
              <TextInput value={repeat} onChangeText={setRepeat} style={ui.input} editable={!busy}
                secureTextEntry={!visible} onSubmitEditing={submit} />
            </View>}
            {!!error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}
            <Button disabled={busy} onPress={submit} label={busy ? 'Подождите…' : signup ? 'Зарегистрироваться' : 'Войти'} />
            <Button secondary disabled={busy} onPress={() => {
              setSignup(!signup); setPassword(''); setRepeat(''); setError(''); setVisible(false);
            }} label={signup ? 'Вернуться ко входу' : 'Создать аккаунт'} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
