import React, { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, ToastAndroid, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Storage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { useAuth } from '../auth/AuthContext';
import { answer, Message, prepare } from '../ai/gemma';
import { colors as c, fonts } from '../theme';

export default function ChatScreen() {
  const { user } = useAuth();
  return user ? <Conversation key={user.id} storageKey={'gemma:' + user.id} /> : null;
}

function Conversation({ storageKey }: { storageKey: string }) {
  const [history, setHistory] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState('Проверка модели…');
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);
  const [busy, setBusy] = useState(false);
  const current = useRef<AbortController | null>(null);
  const list = useRef<FlatList<Message>>(null);
  const ready = status === 'Готова' && !error;

  useEffect(() => {
    let active = true;
    setError('');
    setStatus('Проверка модели…');
    Promise.all([Storage.getItem(storageKey), prepare(s => active && setStatus(s))])
      .then(([saved]) => {
        if (!active) return;
        setHistory(JSON.parse(saved ?? '[]'));
        setStatus('Готова');
      }).catch(e => active && setError(String(e)));
    return () => {
      active = false;
      current.current?.abort();
      current.current = null;
    };
  }, [storageKey, attempt]);

  function save(items: Message[]) {
    setHistory(items);
    Storage.setItem(storageKey, JSON.stringify(items)).catch(() =>
      ToastAndroid.show('Не удалось сохранить историю', ToastAndroid.LONG));
  }

  async function send() {
    if (!input.trim() || !ready || current.current) return;
    const controller = new AbortController();
    current.current = controller;
    setBusy(true);
    setInput('');
    const messages: Message[] = [...history, { role: 'user', content: input.trim() }];
    let reply: Message = { role: 'assistant', content: '' };
    setHistory([...messages, reply]);
    try {
      await answer(messages, controller.signal, content => {
        if (controller.signal.aborted) return;
        reply = { role: 'assistant', content };
        setHistory([...messages, reply]);
      });
    } catch (e) {
      if (!controller.signal.aborted) reply = { role: 'assistant', error: true, content: String(e) };
    } finally {
      if (current.current === controller) {
        if (!reply.content.trim()) reply = { role: 'assistant', error: true, content: 'Ответ остановлен' };
        if (controller.signal.aborted) reply.interrupted = true;
        save([...messages, reply]);
        current.current = null;
        setBusy(false);
      }
    }
  }

  return <View style={s.page}>
    <View style={s.row}>
      <Ionicons name="sparkles" size={24} color={c.primary} />
      <View style={{ flex: 1 }}>
        <Text style={s.title}>Gemma 3 · 270M</Text>
        <Text style={{ color: error ? c.danger : ready ? c.success : c.textMuted }}>
          {error ? 'Ошибка подготовки' : busy ? 'Пишет…' : status} · На устройстве
        </Text>
      </View>
      <Pressable accessibilityLabel="Очистить чат" disabled={busy || !ready || !history.length}
        hitSlop={10} onPress={() => Alert.alert('Удалить переписку?', 'История этого аккаунта на устройстве будет удалена.', [
          { text: 'Отмена' }, { text: 'Удалить', onPress: () => save([]) }
        ])}>
        <Ionicons name="trash-outline" size={21} color={c.textMuted} />
      </Pressable>
    </View>
    <FlatList ref={list} data={history} keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ flexGrow: 1, padding: 16, gap: 10 }}
      onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
      onLayout={() => list.current?.scrollToEnd({ animated: false })}
      ListEmptyComponent={<View style={{ marginVertical: 'auto', gap: 12 }}>
        <Text style={[s.title, { fontSize: 24 }]}>{error ? 'Не удалось открыть чат' : 'Чем могу помочь?'}</Text>
        {error ? <>
          <Text numberOfLines={5}>{error}</Text>
          <Pressable style={s.bubble} onPress={() => retry(n => n + 1)}><Text style={s.text}>Повторить</Text></Pressable>
        </> : ready ? ['Что такое React Native?', 'Придумай название для кафе'].map(q =>
          <Pressable key={q} style={s.bubble} onPress={() => setInput(q)}><Text style={s.text}>{q}</Text></Pressable>
        ) : <Text style={s.text}>Для первой загрузки потребуется интернет и около 253 МБ.</Text>}
      </View>}
      renderItem={({ item }) => {
        const mine = item.role === 'user';
        return <Pressable style={[s.bubble, mine && s.mine]} onLongPress={async () => {
          await Clipboard.setStringAsync(item.content);
          ToastAndroid.show('Скопировано', ToastAndroid.SHORT);
        }}>
          <Text style={[s.text, { color: mine ? c.white : item.error ? c.danger : c.text }]}>{item.content || '…'}</Text>
        </Pressable>;
      }} />
    <View style={s.row}>
      <TextInput style={[s.text, s.input]} multiline maxLength={700} editable={!!ready && !busy}
        placeholder="Сообщение" placeholderTextColor={c.textMuted} value={input} onChangeText={setInput} />
      <Pressable accessibilityLabel={busy ? 'Остановить' : 'Отправить'} disabled={!busy && (!ready || !input.trim())}
        onPress={() => busy ? current.current?.abort() : send()}
        style={[s.button, !busy && (!ready || !input.trim()) && { opacity: 0.4 }]}>
        <Ionicons name={busy ? 'stop' : 'arrow-up'} size={22} color={c.white} />
      </Pressable>
    </View>
  </View>;
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: c.surface },
  title: { fontFamily: fonts.bold, fontSize: 17, color: c.text },
  text: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, color: c.text },
  bubble: { alignSelf: 'flex-start', maxWidth: '90%', backgroundColor: c.surface, padding: 14, borderRadius: 18, borderBottomLeftRadius: 4 },
  mine: { alignSelf: 'flex-end', backgroundColor: c.primary, borderBottomLeftRadius: 18, borderBottomRightRadius: 4 },
  input: { flex: 1, maxHeight: 120, padding: 12, backgroundColor: c.background, borderRadius: 18 },
  button: { padding: 11, backgroundColor: c.primary, borderRadius: 24 },
});
