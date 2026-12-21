import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius, spacing } from '../theme';
import { prepare, reply, type Model } from './model';

type Message = { role: 'user' | 'assistant'; content: string; failed?: boolean };
const checking = 'Проверка кэша…';
const describe = (error: unknown) => error instanceof Error ? error.message : String(error);

export default function ChatScreen() {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState(checking);
  const [failed, setFailed] = useState(false);
  const [model, setModel] = useState<Model>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef<FlatList<Message>>(null);
  const active = useRef<AbortController | null>(null);
  const pending = useRef<Promise<void> | null>(null);

  useEffect(() => {
    const load = new AbortController();
    const task = prepare(load.signal, text => {
      if (!load.signal.aborted) setStatus(text);
    }).then(value => {
      if (value && !load.signal.aborted) {
        setModel(value);
        setStatus('Готово');
      }
      return value;
    }).catch(error => {
      if (!load.signal.aborted) {
        setFailed(true);
        setStatus('Ошибка загрузки. ' + describe(error));
      }
    });
    return () => {
      load.abort();
      active.current?.abort();
      void Promise.allSettled([pending.current]).then(() => task)
        .then(value => value && value.unload()).catch(console.warn);
    };
  }, [attempt]);

  async function send() {
    const question = input.trim();
    if (!model || !question || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setInput('');
    const history: Message[] = [...messages, { role: 'user', content: question }];
    const show = (content: string, failed = false) =>
      setMessages([...history, { role: 'assistant', content, failed }]);
    show('');
    // Keep complete successful turns within the small model's context window.
    const context = history.filter((item, index) =>
      !item.failed && !history[index + 1]?.failed
    ).slice(-5).map(({ role, content }) => ({ role, content }));
    let partial = '';
    try {
      pending.current = reply(model, context, controller.signal, text => {
        partial = text;
        show(text);
      });
      await pending.current;
    } catch (error) {
      if (!controller.signal.aborted) show('Ошибка ответа. ' + describe(error), true);
    } finally {
      if (controller.signal.aborted) show(partial || 'Ответ остановлен.', true);
      active.current = null;
      pending.current = null;
      setBusy(false);
    }
  }

  const disabled = !busy && (!model || !input.trim());
  return (
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.banner, failed && styles.error]}>
        <Text style={styles.title}>{Platform.OS === 'web' ? 'В браузере · Qwen 0.5B' : 'On-device · Llama (Qwen 0.5B)'}</Text>
        <Text style={{ color: failed ? colors.danger : colors.textMuted }}>{status}</Text>
        {failed && <Pressable accessibilityRole="button" hitSlop={8} onPress={() => {
          setFailed(false);
          setStatus(checking);
          setAttempt(n => n + 1);
        }}><Text style={styles.title}>Повторить</Text></Pressable>}
      </View>
      <FlatList ref={list} data={messages} contentContainerStyle={styles.list}
        keyExtractor={(_, index) => String(index)} keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
        ListEmptyComponent={<Text style={styles.hint}>{model
          ? 'Задайте вопрос. Переписка остаётся на устройстве.'
          : 'При первом запуске понадобится интернет для скачивания модели (около 491 МБ).'}</Text>}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' && styles.mine, item.failed && styles.error]}>
            <Text selectable style={[styles.text, item.role === 'user' && styles.white]}>
              {item.content || '…'}
            </Text>
          </View>
        )} />
      <View style={styles.row}>
        <TextInput style={styles.input} value={input} onChangeText={setInput}
          placeholder="Ваш вопрос" placeholderTextColor={colors.textSoft}
          editable={!!model && !busy} maxLength={500} multiline />
        <Pressable accessibilityRole="button" disabled={disabled}
          style={[styles.button, disabled && { opacity: 0.45 }]}
          onPress={() => busy ? active.current?.abort() : void send()}>
          <Text style={styles.white}>{busy ? 'Стоп' : 'Отправить'}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  banner: { backgroundColor: colors.primarySoft, padding: spacing.lg, gap: spacing.xs },
  title: { color: colors.primary, fontWeight: '700', fontSize: 16 },
  list: { padding: spacing.lg, gap: spacing.md },
  hint: { color: colors.textMuted, lineHeight: 22, textAlign: 'center', marginTop: spacing.xl },
  bubble: { alignSelf: 'flex-start', maxWidth: '88%', padding: spacing.md,
    borderRadius: radius.lg, backgroundColor: colors.surface },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  error: { backgroundColor: colors.dangerSoft },
  text: { fontSize: 16, lineHeight: 22, color: colors.text },
  white: { color: colors.white },
  row: { padding: spacing.md, backgroundColor: colors.surface, flexDirection: 'row',
    gap: spacing.sm, alignItems: 'flex-end' },
  input: { flex: 1, minHeight: 46, maxHeight: 120, fontSize: 16, color: colors.text,
    borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: spacing.md },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, minHeight: 46,
    paddingHorizontal: spacing.md, justifyContent: 'center' },
});
