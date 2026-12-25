import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { modelAvailable, prepareModel, type ChatMessage, type ChatModel } from '../chat/model';
import { colors } from '../theme';
import { courseStyles } from './courseStyles';

type Message = ChatMessage & { id: number; failed?: boolean };
type Status = { kind: 'loading' | 'ready' | 'error' | 'unsupported'; label: string };

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<Status>(modelAvailable
    ? { kind: 'loading', label: 'Проверяем кэш модели…' }
    : { kind: 'unsupported', label: 'Для Qwen нужна мобильная сборка с llama.rn.' });
  const model = useRef<ChatModel | null>(null);
  const active = useRef<AbortController | null>(null);
  const generation = useRef<Promise<void> | null>(null);
  const list = useRef<FlatList<Message>>(null);
  const nextId = useRef(0);
  const canSend = Boolean(status.kind === 'ready' && draft.trim() && !sending);

  useEffect(() => {
    if (!modelAvailable) return;
    let mounted = true;
    async function load() {
      try {
        const ready = await prepareModel((progress) => {
          if (!mounted) return;
          setStatus({ kind: 'loading', label: progress === null ? 'Открываем Qwen…' : `Загружаем модель… ${progress}%` });
        });
        if (!mounted) {
          await ready.dispose();
          return;
        }
        model.current = ready;
        setStatus({ kind: 'ready', label: 'Qwen 0.5B готова к работе' });
      } catch (error) {
        if (mounted) setStatus({ kind: 'error', label: error instanceof Error ? error.message : 'Не удалось загрузить модель.' });
      }
    }
    void load();
    return () => {
      mounted = false;
      active.current?.abort();
      const current = model.current;
      model.current = null;
      if (current) void Promise.resolve(generation.current).catch(() => {}).then(() => current.dispose()).catch(() => {});
    };
  }, [attempt]);

  async function send() {
    const current = model.current;
    if (!canSend || !current || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    const user: Message = { id: ++nextId.current, role: 'user', content: draft.trim() };
    const reply: Message = { id: ++nextId.current, role: 'assistant', content: '' };
    const history = [...messages.filter((message) => !message.failed), user];
    setMessages([...messages, user, reply]);
    setDraft('');
    setSending(true);
    function update(content: string, failed = false) {
      if (!controller.signal.aborted) {
        setMessages((items) => items.map((item) => item.id === reply.id ? { ...item, content, failed } : item));
      }
    }
    try {
      generation.current = current.reply(history.slice(-12).map(({ role, content }) => ({ role, content })), controller.signal, update);
      await generation.current;
    } catch (error) {
      update(error instanceof Error ? error.message : 'Не удалось получить ответ.', true);
    } finally {
      active.current = null;
      generation.current = null;
      if (!controller.signal.aborted) setSending(false);
    }
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={list}
          data={messages}
          keyExtractor={(item) => String(item.id)}
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text accessibilityRole="header" style={courseStyles.title}>Локальный чат</Text>
              <Text style={courseStyles.muted}>Сообщения обрабатываются на устройстве.</Text>
              <View accessibilityLiveRegion="polite" style={styles.status}>
                {status.kind === 'loading' && <ActivityIndicator color={colors.green} />}
                <Text style={[courseStyles.label, styles.statusLabel]}>{status.label}</Text>
              </View>
              {status.kind === 'error' && (
                <Pressable accessibilityRole="button" onPress={() => {
                  setStatus({ kind: 'loading', label: 'Проверяем кэш модели…' });
                  setAttempt((value) => value + 1);
                }}><Text style={courseStyles.link}>Повторить загрузку</Text></Pressable>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
              <Text style={styles.role}>{item.role === 'user' ? 'Ты' : 'Qwen'}</Text>
              <Text style={item.failed ? courseStyles.error : courseStyles.text}>{item.content || 'Готовим ответ…'}</Text>
            </View>
          )}
        />
        <View style={styles.composer}>
          <TextInput accessibilityLabel="Сообщение для Qwen" value={draft} onChangeText={setDraft} onSubmitEditing={send} returnKeyType="send" placeholder="Спросить Qwen…" placeholderTextColor={colors.muted} maxLength={1000} style={[courseStyles.input, styles.input]} editable={status.kind === 'ready' && !sending} />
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
  statusLabel: { flex: 1 },
  bubble: { maxWidth: '88%', padding: 15, borderRadius: 18, gap: 5 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: colors.mint, borderBottomRightRadius: 5 },
  assistantBubble: { alignSelf: 'flex-start', backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderBottomLeftRadius: 5 },
  role: { fontSize: 12, fontWeight: '700', color: colors.muted },
  composer: { alignSelf: 'center', width: '100%', maxWidth: 640, flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 16, backgroundColor: colors.paper, borderTopColor: colors.line, borderTopWidth: 1 },
  input: { flex: 1, minHeight: 48 },
  send: { minHeight: 48, paddingHorizontal: 15, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.green, borderRadius: 14 },
});
