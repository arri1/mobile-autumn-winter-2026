import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { streamText, generateText } from 'ai';
import { llama, downloadModel, isModelDownloaded } from '@react-native-ai/llama';

const MODEL_ID = 'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';

type Msg = { id: string; role: 'user' | 'assistant'; text: string };

type Status = 'downloading' | 'loading' | 'ready' | 'error';

export default function ChatScreen() {
  const [status, setStatus] = useState<Status>('downloading');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const modelRef = useRef<any>(null);

  // Автозагрузка модели при монтировании
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        setStatus('downloading');
        setError(null);

        const already = await isModelDownloaded(MODEL_ID);
        let path: string;

        if (already) {
          setProgress(100);
        } else {
          path = await downloadModel(MODEL_ID, (p: any) => {
            if (!cancelled) setProgress(p.percentage ?? 0);
          });
        }

        if (cancelled) return;

        setStatus('loading');
        const model = llama.languageModel(MODEL_ID);
        await model.prepare();

        if (cancelled) return;

        modelRef.current = model;
        setStatus('ready');
      } catch (e) {
        if (!cancelled) {
          setStatus('error');
          setError(e instanceof Error ? e.message : 'Не удалось загрузить модель');
        }
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, []);

  async function send() {
    const text = input.trim();
    if (!text || sending || status !== 'ready' || !modelRef.current) return;

    const userMsg: Msg = { id: Date.now().toString(), role: 'user', text };
    const assistantId = (Date.now() + 1).toString();
    const assistantMsg: Msg = { id: assistantId, role: 'assistant', text: '' };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
    setSending(true);

    try {
      const model = modelRef.current;
      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.text,
      }));

      let gotText = false;

      const result = streamText({
        model,
        system: 'Отвечай кратко и по делу.',
        messages: history as any,
      });

      for await (const part of result.fullStream) {
        if (part.type === 'text-delta') {
          gotText = true;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, text: m.text + part.text } : m
            )
          );
        }
      }

      // Fallback: если стрим пустой — пробуем generateText
      if (!gotText) {
        const { text: answer } = await generateText({
          model,
          system: 'Отвечай кратко и по делу.',
          messages: history as any,
        });
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: answer } : m))
        );
      }
    } catch (e) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, text: `Ошибка: ${e instanceof Error ? e.message : 'неизвестно'}` }
            : m
        )
      );
    } finally {
      setSending(false);
    }
  }

  // --- UI ---

  if (status === 'downloading' || status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2f95dc" />
        <Text style={styles.statusText}>
          {status === 'downloading'
            ? `Скачивание модели: ${Math.round(progress)}%`
            : 'Загрузка модели в память...'}
        </Text>
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Ошибка: {error}</Text>
        <Pressable
          style={styles.retryBtn}
          onPress={() => {
            setStatus('downloading');
            setError(null);
            // перезапуск через изменение ключа или просто reload
          }}
        >
          <Text style={styles.retryText}>Перезапустить</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.banner}>
        <Text style={styles.bannerText}>On-device · Llama (Qwen 0.5B)</Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.role === 'user' ? styles.userBubble : styles.assistantBubble,
            ]}
          >
            <Text
              style={[
                styles.bubbleText,
                item.role === 'user' ? styles.userText : styles.assistantText,
              ]}
            >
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
          placeholder="Напиши сообщение..."
          editable={!sending}
        />
        <Pressable
          style={[styles.sendBtn, (sending || !input.trim()) && styles.sendDisabled]}
          onPress={send}
          disabled={sending || !input.trim()}
        >
          <Text style={styles.sendText}>{sending ? '…' : 'Send'}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#fff' },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  statusText: { marginTop: 12, fontSize: 16, color: '#666' },
  errorText: { color: '#c0392b', fontSize: 16, textAlign: 'center', marginBottom: 16 },
  retryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#3498db',
    borderRadius: 10,
  },
  retryText: { color: '#fff', fontWeight: '600' },
  banner: {
    backgroundColor: '#e8f4f8',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#cde',
  },
  bannerText: { fontSize: 12, color: '#0f7378', fontWeight: '600' },
  list: { padding: 16, flexGrow: 1 },
  bubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 10,
  },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#2f95dc' },
  assistantBubble: { alignSelf: 'flex-start', backgroundColor: '#f0f0f0' },
  bubbleText: { fontSize: 15, lineHeight: 20 },
  userText: { color: '#fff' },
  assistantText: { color: '#222' },
  inputRow: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  sendBtn: {
    backgroundColor: '#2f95dc',
    borderRadius: 20,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.4 },
  sendText: { color: '#fff', fontWeight: '700' },
});