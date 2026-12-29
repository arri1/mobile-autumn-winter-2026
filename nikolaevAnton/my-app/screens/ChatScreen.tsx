import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { streamText, generateText } from 'ai';
import { llama, downloadModel, isModelDownloaded } from '@react-native-ai/llama';

type Msg = { id: string; role: 'user' | 'assistant'; content: string };
type Status = 'downloading' | 'loading' | 'ready' | 'error';

const MODEL_URL =
  'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';

export default function ChatScreen() {
  const [status, setStatus] = useState<Status>('downloading');
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const modelRef = useRef<any>(null);

  async function enableLlama() {
    try {
      setError(null);
      setStatus('downloading');

      let path: string;
      if (await isModelDownloaded(MODEL_URL)) {
        path = await downloadModel(MODEL_URL);
      } else {
        path = await downloadModel(MODEL_URL);
      }

      setStatus('loading');
      const model = llama.languageModel(path);
      await model.prepare();
      modelRef.current = model;
      setStatus('ready');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось загрузить модель');
      setStatus('error');
    }
  }

  useEffect(() => {
    enableLlama();
  }, []);

  async function onSend() {
    const text = input.trim();
    if (!text || status !== 'ready' || sending) return;

    const userMsg: Msg = { id: String(Date.now()), role: 'user', content: text };
    const assistantId = String(Date.now() + 1);
    const assistantMsg: Msg = { id: assistantId, role: 'assistant', content: '' };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
    setSending(true);

    const history = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const model = modelRef.current;
      let gotText = false;

      const result = streamText({
        model,
        system: 'Be concise.',
        messages: history,
      });

      for await (const part of result.fullStream) {
        if (part.type === 'text-delta') {
          gotText = true;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + part.text } : m,
            ),
          );
        }
      }

      if (!gotText) {
        const res = await generateText({
          model,
          system: 'Be concise.',
          messages: history,
        });
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: res.text || 'Пустой ответ' } : m,
          ),
        );
      }
    } catch (e) {
      const errText = e instanceof Error ? e.message : 'Ошибка генерации';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, content: `Ошибка: ${errText}` } : m,
        ),
      );
    } finally {
      setSending(false);
    }
  }

  const bannerText =
    status === 'downloading'
      ? 'Downloading…'
      : status === 'loading'
        ? 'Loading…'
        : status === 'ready'
          ? 'On-device · Llama (Qwen 0.5B)'
          : `Ошибка: ${error ?? 'неизвестно'}`;

  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <Text style={styles.bannerText}>{bannerText}</Text>
        {status === 'error' && (
          <Pressable style={styles.retryBtn} onPress={enableLlama}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        )}
        {(status === 'downloading' || status === 'loading') && (
          <ActivityIndicator size="small" />
        )}
      </View>

      <FlatList
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.role === 'user' ? styles.userBubble : styles.assistantBubble,
            ]}
          >
            <Text style={item.role === 'user' ? styles.userText : styles.assistantText}>
              {item.content}
            </Text>
          </View>
        )}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Сообщение…"
          editable={status === 'ready' && !sending}
        />
        <Pressable
          style={[
            styles.sendBtn,
            (status !== 'ready' || sending || !input.trim()) && styles.sendDisabled,
          ]}
          onPress={onSend}
          disabled={status !== 'ready' || sending || !input.trim()}
        >
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#f4f4f5',
    gap: 8,
  },
  bannerText: { fontSize: 13, color: '#333', flex: 1 },
  retryBtn: { backgroundColor: '#111', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: '600' },
  list: { padding: 12, gap: 8 },
  bubble: { maxWidth: '85%', padding: 10, borderRadius: 12 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#111' },
  assistantBubble: { alignSelf: 'flex-start', backgroundColor: '#f4f4f5' },
  userText: { color: '#fff' },
  assistantText: { color: '#111' },
  inputRow: { flexDirection: 'row', padding: 12, gap: 8, borderTopWidth: 1, borderColor: '#eee' },
  input: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 10, fontSize: 16 },
  sendBtn: { backgroundColor: '#111', paddingHorizontal: 16, justifyContent: 'center', borderRadius: 10 },
  sendDisabled: { opacity: 0.4 },
  sendText: { color: '#fff', fontWeight: '600' },
});