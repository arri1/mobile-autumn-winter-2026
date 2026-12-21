import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { downloadModel, isModelDownloaded, llama } from '@react-native-ai/llama';
import { generateText, streamText, type LanguageModel, type ModelMessage } from 'ai';
import { Button } from '../components';
import { colors } from '../theme';

// Пара 6: чат с моделью прямо на телефоне, без сервера. Спека: SPECS/lab-chat-llama.md
const MODEL_ID = 'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';
const SYSTEM_PROMPT = 'Ты помощник, который работает прямо на телефоне. Отвечай коротко.';

type Message = { id: string; role: 'user' | 'assistant'; text: string };

type Status =
  | { kind: 'downloading'; percent: number }
  | { kind: 'loading' }
  | { kind: 'ready' }
  | { kind: 'error'; message: string };

export default function ChatScreen() {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const modelRef = useRef<LanguageModel | null>(null);

  async function loadModel() {
    try {
      // модель качается один раз (~400 МБ), потом берётся из кэша
      const cached = await isModelDownloaded(MODEL_ID);
      setStatus(cached ? { kind: 'loading' } : { kind: 'downloading', percent: 0 });

      const path = await downloadModel(MODEL_ID, (p) => {
        setStatus({ kind: 'downloading', percent: Math.round(p.percentage) });
      });

      setStatus({ kind: 'loading' });
      const model = llama.languageModel(path);
      await model.prepare();
      modelRef.current = model;
      setStatus({ kind: 'ready' });
    } catch (e) {
      setStatus({ kind: 'error', message: e instanceof Error ? e.message : 'Не удалось загрузить модель' });
    }
  }

  // модель грузится сама при открытии вкладки
  useEffect(() => {
    loadModel();
  }, []);

  function setAnswer(id: string, text: string) {
    setMessages((list) => list.map((m) => (m.id === id ? { ...m, text } : m)));
  }

  async function send() {
    const text = input.trim();
    const model = modelRef.current;
    if (!text || sending || !model) return;

    const userMsg: Message = { id: String(Date.now()), role: 'user', text };
    const answerId = `${userMsg.id}-a`;
    const history = [...messages, userMsg];

    setInput('');
    setSending(true);
    setMessages([...history, { id: answerId, role: 'assistant', text: '' }]);

    const modelMessages: ModelMessage[] = history.map((m) => ({ role: m.role, content: m.text }));

    try {
      let answer = '';
      const result = streamText({ model, system: SYSTEM_PROMPT, messages: modelMessages });

      // ответ приходит по кусочкам, сразу показываю их в пузыре
      for await (const part of result.fullStream) {
        if (part.type === 'text-delta') {
          answer += part.text;
          setAnswer(answerId, answer);
        } else if (part.type === 'error') {
          throw part.error instanceof Error ? part.error : new Error(String(part.error));
        }
      }

      // иногда стрим приходит пустой, тогда пробую обычный generateText
      if (!answer.trim()) {
        const res = await generateText({ model, system: SYSTEM_PROMPT, messages: modelMessages });
        answer = res.text.trim();
        setAnswer(answerId, answer || 'Модель ничего не ответила, попробуй спросить по-другому.');
      }
    } catch (e) {
      setAnswer(answerId, e instanceof Error ? e.message : 'Что-то пошло не так');
    } finally {
      setSending(false);
    }
  }

  const ready = status.kind === 'ready';

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={88}
    >
      <View style={styles.banner}>
        {status.kind === 'downloading' && (
          <View style={styles.row}>
            <ActivityIndicator color={colors.accent} />
            <Text style={styles.bannerText}>Скачиваю модель… {status.percent}%</Text>
          </View>
        )}
        {status.kind === 'loading' && (
          <View style={styles.row}>
            <ActivityIndicator color={colors.accent} />
            <Text style={styles.bannerText}>Загружаю модель…</Text>
          </View>
        )}
        {status.kind === 'ready' && (
          <Text style={styles.bannerText}>On-device · Llama (Qwen 0.5B)</Text>
        )}
        {status.kind === 'error' && (
          <View style={styles.errorBox}>
            <Text style={styles.error}>{status.message}</Text>
            <Button title="Повторить" variant="secondary" onPress={loadModel} />
          </View>
        )}
      </View>

      <FlatList
        style={styles.flex}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>Спроси что-нибудь</Text>}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.botBubble]}>
            <Text style={item.role === 'user' ? styles.userText : styles.botText}>
              {item.text || '…'}
            </Text>
          </View>
        )}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder={ready ? 'Сообщение' : 'Модель ещё не готова'}
          placeholderTextColor={colors.disabled}
          editable={ready && !sending}
          multiline
        />
        <Button title="Отправить" disabled={!ready || sending || !input.trim()} onPress={send} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  banner: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bannerText: { fontSize: 14, color: colors.textSecondary },
  errorBox: { gap: 8 },
  error: { color: colors.danger },
  list: { padding: 16, gap: 8 },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: 40 },
  bubble: { maxWidth: '85%', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: colors.accent },
  botBubble: { alignSelf: 'flex-start', backgroundColor: colors.surface },
  userText: { color: colors.accentText, fontSize: 16 },
  botText: { color: colors.text, fontSize: 16 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
});
