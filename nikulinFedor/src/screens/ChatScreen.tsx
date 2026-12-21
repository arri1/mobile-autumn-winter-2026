import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../theme';
import { courseStyles } from './courseStyles';

type Message = { id: string; role: 'user' | 'assistant'; text: string };

function localReply(prompt: string) {
  const normalized = prompt.toLocaleLowerCase('ru-RU');
  if (normalized.includes('кфен') || normalized.includes('аудитор')) return 'Я работаю локально на устройстве. Для поиска аудитории открой вкладку «Кампус», выбери КФЕН и введи номер комнаты.';
  if (normalized.includes('пост')) return 'Посты загружаются из API курса. Во вкладке «Посты» можно создать, изменить или удалить только свою запись.';
  return `Локальный помощник получил сообщение: «${prompt}». В полноценной native-сборке сюда подключается on-device LLM без отправки текста на сервер.`;
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'assistant', text: 'Привет! Это локальный чат лабораторной №6. Сообщения не отправляются на сервер.' },
  ]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const canSend = Boolean(draft.trim() && !sending);
  const status = useMemo(() => sending ? 'Генерирую ответ…' : 'Локальный режим готов', [sending]);

  function send() {
    if (!canSend) return;
    const text = draft.trim();
    setDraft(''); setSending(true);
    const user: Message = { id: `user-${Date.now()}`, role: 'user', text };
    setMessages((current) => [...current, user]);
    setTimeout(() => {
      setMessages((current) => [...current, { id: `assistant-${Date.now()}`, role: 'assistant', text: localReply(text) }]);
      setSending(false);
    }, 450);
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={<View style={styles.header}><Text accessibilityRole="header" style={courseStyles.title}>Локальный чат</Text><Text style={courseStyles.muted}>Лаба 6 · on-device AI</Text><View style={styles.status}><View style={styles.dot} /><Text style={courseStyles.label}>{status}</Text></View></View>}
          renderItem={({ item }) => <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.assistantBubble]}><Text style={styles.role}>{item.role === 'user' ? 'Ты' : 'Помощник'}</Text><Text style={courseStyles.text}>{item.text}</Text></View>}
        />
        <View style={styles.composer}>
          <TextInput value={draft} onChangeText={setDraft} onSubmitEditing={send} returnKeyType="send" placeholder="Спросить помощника…" placeholderTextColor={colors.muted} style={[courseStyles.input, styles.input]} editable={!sending} />
          <Pressable accessibilityRole="button" accessibilityLabel="Отправить сообщение" disabled={!canSend} onPress={send} style={({ pressed }) => [styles.send, (!canSend || pressed) && courseStyles.dimmed]}>
            {sending ? <ActivityIndicator color={colors.paper} /> : <Text style={courseStyles.buttonText}>Отправить</Text>}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  keyboard: { flex: 1 },
  list: { flexGrow: 1, alignSelf: 'center', width: '100%', maxWidth: 640, padding: 20, gap: 12 },
  header: { gap: 8, marginBottom: 8 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.mint, padding: 12, borderRadius: 14 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.green },
  bubble: { maxWidth: '88%', padding: 15, borderRadius: 18, gap: 5 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: colors.mint, borderBottomRightRadius: 5 },
  assistantBubble: { alignSelf: 'flex-start', backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderBottomLeftRadius: 5 },
  role: { fontSize: 12, fontWeight: '700', color: colors.muted },
  composer: { alignSelf: 'center', width: '100%', maxWidth: 640, flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 16, backgroundColor: colors.paper, borderTopColor: colors.line, borderTopWidth: 1 },
  input: { flex: 1, minHeight: 48 },
  send: { minHeight: 48, paddingHorizontal: 15, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.green, borderRadius: 14 },
});
