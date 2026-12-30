import { useCallback, useEffect, useRef, useState } from 'react';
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
import { downloadModel, isModelDownloaded, llama, type LlamaLanguageModel } from '@react-native-ai/llama';
import { generateText, streamText, type ModelMessage } from 'ai';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

type ModelStatus =
  | { kind: 'checking' }
  | { kind: 'downloading'; progress: number }
  | { kind: 'loading' }
  | { kind: 'ready' }
  | { kind: 'error'; reason: string };

const MODEL_ID = 'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';
const SYSTEM_PROMPT = 'Ты полезный ассистент. Отвечай кратко на языке пользователя. Генерируй ответ только на устройстве.';

function createMessageId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function finishReasonLabel(reason: unknown): string {
  if (typeof reason === 'string') return reason;
  if (typeof reason === 'object' && reason !== null && 'unified' in reason) {
    return String(reason.unified);
  }
  return 'неизвестная причина';
}

export function ChatScreen() {
  const [status, setStatus] = useState<ModelStatus>({ kind: 'checking' });
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const mountedRef = useRef(false);
  const loadingModelRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const modelRef = useRef<LlamaLanguageModel | null>(null);
  const modelPathRef = useRef<string | null>(null);

  const enableLlama = useCallback(async () => {
    if (loadingModelRef.current || modelRef.current) return;
    loadingModelRef.current = true;

    try {
      const cached = modelPathRef.current !== null || await isModelDownloaded(MODEL_ID);
      if (mountedRef.current) {
        setStatus(cached ? { kind: 'loading' } : { kind: 'downloading', progress: 0 });
      }

      const modelPath = modelPathRef.current ?? await downloadModel(MODEL_ID, ({ percentage }) => {
        if (mountedRef.current) {
          setStatus({ kind: 'downloading', progress: Math.round(percentage) });
        }
      });
      modelPathRef.current = modelPath;
      if (!mountedRef.current) return;

      setStatus({ kind: 'loading' });
      const model = llama.languageModel(modelPath);
      await model.prepare();
      if (!mountedRef.current) {
        await model.unload();
        return;
      }

      modelRef.current = model;
      setStatus({ kind: 'ready' });
    } catch (error) {
      if (mountedRef.current) {
        setStatus({
          kind: 'error',
          reason: error instanceof Error ? error.message : 'Не удалось загрузить модель Llama.',
        });
      }
    } finally {
      loadingModelRef.current = false;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void Promise.resolve().then(() => {
      if (mountedRef.current) return enableLlama();
    });

    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      const model = modelRef.current;
      modelRef.current = null;
      if (model) {
        void model.unload().catch((error: unknown) => {
          console.warn('Не удалось освободить модель Llama:', error);
        });
      }
    };
  }, [enableLlama]);

  const updateAssistant = useCallback((assistantId: string, content: string) => {
    setMessages((current) =>
      current.map((message) => message.id === assistantId ? { ...message, content } : message),
    );
  }, []);

  const send = useCallback(async () => {
    const text = input.trim();
    const model = modelRef.current;
    if (!text || sending || status.kind !== 'ready' || !model) return;

    const userMessage: ChatMessage = { id: createMessageId(), role: 'user', content: text };
    const assistantId = createMessageId();
    const history = [...messages, userMessage];
    const modelMessages: ModelMessage[] = history.map((message) => ({
      role: message.role,
      content: message.content,
    }));

    setInput('');
    setSending(true);
    setMessages([...history, { id: assistantId, role: 'assistant', content: '' }]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      let reply = '';
      const streamed = streamText({
        model,
        system: SYSTEM_PROMPT,
        messages: modelMessages,
        abortSignal: controller.signal,
      });

      for await (const part of streamed.fullStream) {
        if (part.type === 'text-delta') {
          reply += part.text;
          updateAssistant(assistantId, reply);
        } else if (part.type === 'error') {
          throw part.error instanceof Error ? part.error : new Error(String(part.error));
        }
      }

      if (!reply.trim()) {
        const finalText = await streamed.text;
        if (finalText.trim()) {
          reply = finalText;
          updateAssistant(assistantId, reply);
        }
      }

      if (!reply.trim()) {
        const generated = await generateText({
          model,
          system: SYSTEM_PROMPT,
          messages: modelMessages,
          abortSignal: controller.signal,
        });
        reply = generated.text.trim();
        if (reply) {
          updateAssistant(assistantId, reply);
        } else {
          updateAssistant(
            assistantId,
            `Модель не вернула ответ (${finishReasonLabel(generated.finishReason)}). Попробуй задать вопрос подробнее.`,
          );
        }
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        updateAssistant(
          assistantId,
          error instanceof Error ? error.message : 'Не удалось получить ответ от модели.',
        );
      }
    } finally {
      if (mountedRef.current) setSending(false);
      if (abortRef.current === controller) abortRef.current = null;
    }
  }, [input, messages, sending, status.kind, updateAssistant]);

  const canSend = input.trim() !== '' && !sending && status.kind === 'ready';
  const isBusy = status.kind === 'checking' || status.kind === 'downloading' || status.kind === 'loading';
  const busyLabel = status.kind === 'downloading'
    ? `Скачиваем модель Llama… ${status.progress}%`
    : status.kind === 'loading'
      ? 'Загружаем модель в память…'
      : 'Подготавливаем Llama…';

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={88}
    >
      <View style={styles.banner}>
        {isBusy ? (
          <View style={styles.bannerRow}>
            <ActivityIndicator color="#176b57" />
            <Text style={styles.bannerText}>{busyLabel}</Text>
          </View>
        ) : status.kind === 'ready' ? (
          <Text style={styles.bannerText}>On-device · Llama (Qwen 0.5B)</Text>
        ) : (
          <View style={styles.bannerColumn}>
            <Text style={styles.errorText}>{status.reason}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void enableLlama()}
              style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
            >
              <Text style={styles.retryText}>Повторить загрузку</Text>
            </Pressable>
          </View>
        )}
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(message) => message.id}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={(
          <Text style={styles.emptyText}>Задай вопрос — ответ будет сгенерирован на этом устройстве.</Text>
        )}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
            <Text style={[styles.messageText, item.role === 'user' ? styles.userText : styles.assistantText]}>
              {item.content || (sending ? '…' : '')}
            </Text>
          </View>
        )}
      />

      <View style={styles.composer}>
        <TextInput
          accessibilityLabel="Сообщение для локальной модели"
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Напиши сообщение"
          placeholderTextColor="#8a908a"
          editable={status.kind === 'ready' && !sending}
          multiline
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Отправить сообщение"
          style={({ pressed }) => [styles.sendButton, !canSend && styles.sendDisabled, pressed && styles.pressed]}
          onPress={() => void send()}
          disabled={!canSend}
        >
          <Text style={styles.sendText}>{sending ? '…' : 'Отправить'}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#f7f5ee' },
  banner: { minHeight: 54, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#e9e7df' },
  bannerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bannerColumn: { gap: 10 },
  bannerText: { color: '#176b57', fontSize: 13, flexShrink: 1, fontWeight: '600' },
  errorText: { color: '#a13e35', fontSize: 13 },
  retryButton: { alignSelf: 'flex-start', borderRadius: 10, backgroundColor: '#fffefa', paddingHorizontal: 12, paddingVertical: 8 },
  retryText: { color: '#176b57', fontSize: 13, fontWeight: '700' },
  messageList: { flexGrow: 1, gap: 10, padding: 16 },
  emptyText: { color: '#68716b', textAlign: 'center', lineHeight: 21, marginTop: 40 },
  bubble: { maxWidth: '86%', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#176b57' },
  assistantBubble: { alignSelf: 'flex-start', backgroundColor: '#fffefa', borderWidth: 1, borderColor: '#e9e7df' },
  messageText: { fontSize: 15, lineHeight: 22 },
  userText: { color: '#fffefa' },
  assistantText: { color: '#202b26' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: '#e9e7df' },
  input: { flex: 1, minHeight: 44, maxHeight: 120, borderRadius: 14, backgroundColor: '#fffefa', color: '#202b26', paddingHorizontal: 13, paddingVertical: 10, fontSize: 15 },
  sendButton: { minHeight: 44, justifyContent: 'center', borderRadius: 14, backgroundColor: '#176b57', paddingHorizontal: 14 },
  sendDisabled: { opacity: 0.45 },
  sendText: { color: '#fffefa', fontSize: 13, fontWeight: '700' },
  pressed: { opacity: 0.75 },
});
