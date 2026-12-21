import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import type { LlamaLanguageModel } from '@react-native-ai/llama';
import { answer, type Message } from '../chat';
import { Button, ui } from '../ui';

const modelId = 'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';
const describe = (error: unknown) => error instanceof Error ? error.message : String(error);

export default function ChatScreen() {
  const header = useHeaderHeight();
  const list = useRef<FlatList<Message>>(null);
  const request = useRef<AbortController | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [model, setModel] = useState<LlamaLanguageModel>();
  const [status, setStatus] = useState('Проверяем модель…');
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    let local: LlamaLanguageModel | undefined;
    async function prepare() {
      const { llama, isModelDownloaded, downloadModel } = await import('@react-native-ai/llama');
      const cached = await isModelDownloaded(modelId);
      if (!active) return;
      if (!cached) setStatus('Скачивание 0%');
      const path = await downloadModel(modelId, ({ percentage }) => {
        if (active && !cached) setStatus(Number.isFinite(percentage) && percentage >= 0
          ? `Скачивание ${percentage}%` : 'Скачивание…');
      });
      if (!active) return;
      setStatus('Загрузка в память…');
      local = llama.languageModel(path);
      await local.prepare();
      if (active) {
        setModel(local);
        setStatus('Готово');
      }
    }
    prepare().catch(reason => {
      if (active) setError('Не удалось загрузить модель. ' + describe(reason));
    });
    return () => {
      active = false;
      request.current?.abort();
      request.current = null;
      local?.unload().catch(console.warn);
    };
  }, [attempt]);

  async function send() {
    const content = draft.trim();
    if (!model || !content || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const history: Message[] = [...messages, { role: 'user', content }];
    function show(text: string, failed = false) {
      if (request.current === controller) {
        setMessages([...history, { role: 'assistant', content: text, failed }]);
      }
    }
    setDraft('');
    setBusy(true);
    show('…');
    try {
      await answer(model, history, controller.signal, show);
    } catch (reason) {
      if (!controller.signal.aborted) show('Ошибка ответа. ' + describe(reason), true);
    } finally {
      if (controller.signal.aborted) show('Ответ остановлен.', true);
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} keyboardVerticalOffset={header}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.banner}>
        <Text style={{ fontWeight: '600' }}>On-device · Llama (Qwen 0.5B)</Text>
        <Text style={error ? ui.error : ui.caption}>{error || status}</Text>
        {!!error && <Button label="Повторить" onPress={() => {
          setError('');
          setStatus('Проверяем модель…');
          setAttempt(n => n + 1);
        }} />}
      </View>
      <FlatList ref={list} data={messages} contentContainerStyle={styles.messages}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
        keyExtractor={(_, index) => String(index)}
        ListEmptyComponent={<Text style={ui.caption}>{model
          ? 'Задайте вопрос. Переписка остаётся на устройстве.'
          : 'При первом запуске для скачивания модели нужен интернет.'}</Text>}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' && styles.mine]}>
            <Text selectable style={[styles.text, item.role === 'user' && styles.white, item.failed && ui.error]}>
              {item.content}
            </Text>
          </View>
        )} />
      <View style={styles.row}>
        <TextInput style={[ui.input, styles.field]} value={draft} onChangeText={setDraft}
          editable={!!model && !busy} maxLength={700} multiline placeholder="Сообщение"
          accessibilityLabel="Сообщение" />
        {busy ? <Button label="Стоп" secondary onPress={() => request.current?.abort()} />
          : <Button label="Отправить" disabled={!model || !draft.trim()} onPress={send} />}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  banner: { padding: 14, gap: 5, alignItems: 'center', backgroundColor: '#f4f4f5' },
  messages: { padding: 16, gap: 10 },
  bubble: { alignSelf: 'flex-start', maxWidth: '88%', backgroundColor: '#f4f4f5', padding: 13, borderRadius: 16 },
  mine: { alignSelf: 'flex-end', backgroundColor: '#111' },
  text: { fontSize: 16, lineHeight: 22, color: '#111' },
  white: { color: '#fff' },
  field: { flex: 1, maxHeight: 120 },
  row: { flexDirection: 'row', alignItems: 'flex-end', padding: 12, gap: 8 },
});
