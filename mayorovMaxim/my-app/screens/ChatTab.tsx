import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { streamText, generateText } from 'ai';
import { llama } from '@react-native-ai/llama';

const MODEL_PATH =
  '/data/data/com.anonymous.myapp/files/llama-models/qwen2.5-0.5b-instruct-q4_k_m.gguf';

type Msg = { id: string; role: 'user' | 'assistant'; content: string };
type Status = 'downloading' | 'loading' | 'ready' | 'error';

let modelInstance: any = null;

export default function ChatTab() {
  const [status, setStatus] = useState<Status>('loading');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList<Msg>>(null);

const loadModel = async () => {
  setStatus('loading');
  setError(null);
  try {
    if (!modelInstance) {
      modelInstance = llama.languageModel(MODEL_PATH);
      await modelInstance.prepare();
    }
    setStatus('ready');
  } catch (e: any) {
    setError(e?.message || 'Ошибка загрузки модели');
    setStatus('error');
  }
};

  useEffect(() => {
    loadModel();
  }, []);

  const send = async () => {
    const text = input.trim();
    if (!text || status !== 'ready' || sending) return;

    const userMsg: Msg = { id: Date.now().toString(), role: 'user', content: text };
    const assistantId = (Date.now() + 1).toString();
    const assistantMsg: Msg = { id: assistantId, role: 'assistant', content: '' };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
    setSending(true);

    const history = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const result = streamText({
        model: modelInstance,
        system: 'Отвечай кратко.',
        messages: history,
      });

      let acc = '';
      for await (const part of result.fullStream) {
        if (part.type === 'text-delta') {
          acc += part.text;
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: acc } : m))
          );
        }
      }

      if (!acc.trim()) {
        // fallback: пустой стрим → generateText
        const gen = await generateText({
          model: modelInstance,
          system: 'Отвечай кратко.',
          messages: history,
        });
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: gen.text } : m))
        );
      }
    } catch (e: any) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: `Ошибка: ${e?.message || 'неизвестно'}` }
            : m
        )
      );
    } finally {
      setSending(false);
    }
  };

  const renderItem = ({ item }: { item: Msg }) => (
    <View
      style={[
        styles.bubble,
        item.role === 'user' ? styles.userBubble : styles.assistantBubble,
      ]}
    >
      <Text style={item.role === 'user' ? styles.userText : styles.assistantText}>
        {item.content || (item.role === 'assistant' && sending ? '…' : '')}
      </Text>
    </View>
  );

  const statusText =
    status === 'downloading'
      ? `Скачивание модели… ${progress}%`
      : status === 'loading'
      ? 'Загрузка модели…'
      : status === 'ready'
      ? 'On-device · Llama (Qwen 0.5B)'
      : `Ошибка: ${error || 'неизвестно'}`;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.banner,
          status === 'ready' && styles.bannerReady,
          status === 'error' && styles.bannerError,
        ]}
      >
        {status === 'downloading' || status === 'loading' ? (
          <ActivityIndicator size="small" color="#111" style={{ marginRight: 8 }} />
        ) : null}
        <Text style={styles.bannerText}>{statusText}</Text>
        {status === 'error' && (
          <Pressable style={styles.retry} onPress={loadModel}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Сообщение…"
          editable={status === 'ready' && !sending}
          multiline
        />
        <Pressable
          style={[
            styles.sendBtn,
            (status !== 'ready' || sending || !input.trim()) && styles.sendBtnDisabled,
          ]}
          onPress={send}
          disabled={status !== 'ready' || sending || !input.trim()}
        >
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#fff' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f2f2f2',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  bannerReady: { backgroundColor: '#e8f7ee' },
  bannerError: { backgroundColor: '#fdeaea' },
  bannerText: { fontSize: 13, color: '#333', flex: 1 },
  retry: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#111',
  },
  retryText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  list: { padding: 12, flexGrow: 1 },
  bubble: {
    maxWidth: '80%',
    padding: 10,
    borderRadius: 14,
    marginVertical: 4,
  },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#111' },
  assistantBubble: { alignSelf: 'flex-start', backgroundColor: '#eee' },
  userText: { color: '#fff', fontSize: 15 },
  assistantText: { color: '#111', fontSize: 15 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
  },
  input: {
    flex: 1,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    marginRight: 8,
  },
  sendBtn: {
    backgroundColor: '#111',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendText: { color: '#fff', fontWeight: '600' },
});