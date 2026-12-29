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
import { downloadModel, isModelDownloaded, llama } from '@react-native-ai/llama';
import { generateText, streamText, type ModelMessage } from 'ai';
import { useChatStore, type ChatMessage } from '../../src/store/chatStore';
import { useAppTheme } from '../../theme/useAppTheme';

type ModelStatus =
  | { kind: 'checking' }
  | { kind: 'ready'; label: string }
  | { kind: 'downloading'; progress: number }
  | { kind: 'loading' }
  | { kind: 'unavailable'; reason: string };

const SYSTEM_PROMPT =
  "You are a helpful assistant running entirely on the user's device. Be concise.";

const LLAMA_MODEL_ID = 'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';

function nextId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function finishReasonLabel(reason: unknown): string {
  if (!reason) return 'empty';
  if (typeof reason === 'string') return reason;
  if (typeof reason === 'object' && reason !== null && 'unified' in reason) {
    return String((reason as { unified: string }).unified);
  }
  return String(reason);
}

export default function ChatScreen() {
  const messages = useChatStore((state) => state.messages);
  const addMessage = useChatStore((state) => state.addMessage);
  const updateMessage = useChatStore((state) => state.updateMessage);
  const removeMessage = useChatStore((state) => state.removeMessage);
  const clearHistoryStore = useChatStore((state) => state.clearHistory);

  const theme = useAppTheme();

  const [status, setStatus] = useState<ModelStatus>({ kind: 'checking' });
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  type LlamaModel = ReturnType<typeof llama.languageModel>;
  const modelRef = useRef<LlamaModel | null>(null);
  const llamaPathRef = useRef<string | null>(null);
  const isInitializingRef = useRef(false);

  const enableLlama = useCallback(async () => {
    if (isInitializingRef.current || modelRef.current) return;
    isInitializingRef.current = true;

    try {
      const cached = llamaPathRef.current != null || (await isModelDownloaded(LLAMA_MODEL_ID));
      setStatus(cached ? { kind: 'loading' } : { kind: 'downloading', progress: 0 });

      const path =
        llamaPathRef.current ??
        (await downloadModel(LLAMA_MODEL_ID, (progress) => {
          setStatus({ kind: 'downloading', progress: Math.round(progress.percentage) });
        }));
      llamaPathRef.current = path;
      setStatus({ kind: 'loading' });

      const model = llama.languageModel(path, {
        contextParams: {
          n_ctx: 1024,
          n_gpu_layers: 0,
          use_mlock: false,
          n_threads: 4,
        },
      });

      await model.prepare();
      modelRef.current = model;
      setStatus({ kind: 'ready', label: 'On-device · Llama (Qwen 0.5B)' });
    } catch (e) {
      setStatus({
        kind: 'unavailable',
        reason: e instanceof Error ? e.message : 'Failed to load Llama model',
      });
    } finally {
      isInitializingRef.current = false;
    }
  }, []);

  useEffect(() => {
    void enableLlama();
    return () => {
      abortRef.current?.abort();
      void modelRef.current?.unload();
      modelRef.current = null;
    };
  }, [enableLlama]);

  const handleClearHistory = useCallback(() => {
    if (sending) return;
    clearHistoryStore();
  }, [sending, clearHistoryStore]);

  const send = useCallback(async () => {
    const text = input.trim();
    const model = modelRef.current;
    if (!text || sending || status.kind !== 'ready' || !model) return;

    const userMessage: ChatMessage = { id: nextId(), role: 'user', content: text };
    const assistantId = nextId();
    const history: ChatMessage[] = [...messages, userMessage];

    setInput('');
    setSending(true);
    addMessage(userMessage);
    addMessage({ id: assistantId, role: 'assistant', content: '' });

    const controller = new AbortController();
    abortRef.current = controller;

    const modelMessages: ModelMessage[] = history.map((m) => ({
      role: m.role,
      content: m.content,
    }));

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
          updateMessage(assistantId, reply);
        } else if (part.type === 'error') {
          throw part.error instanceof Error ? part.error : new Error(String(part.error));
        }
      }

      if (!reply.trim()) {
        const finalText = await streamed.text;
        if (finalText.trim()) {
          reply = finalText;
          updateMessage(assistantId, reply);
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
          updateMessage(assistantId, reply);
        } else {
          const reason = finishReasonLabel(generated.finishReason);
          updateMessage(
            assistantId,
            reason === 'content-filter'
              ? 'The model blocked this reply.'
              : `No answer (${reason}). Try a fuller question.`,
          );
        }
      }
    } catch (e) {
      if (controller.signal.aborted) {
        const currentMsg = useChatStore
          .getState()
          .messages.find((m) => m.id === assistantId);
        if (!currentMsg || currentMsg.content.trim() === '') {
          removeMessage(assistantId);
        }
        return;
      }
      updateMessage(assistantId, e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setSending(false);
      abortRef.current = null;
    }
  }, [input, messages, sending, status, addMessage, updateMessage, removeMessage]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setSending(false);
  }, []);

  const canSend = input.trim() !== '' && !sending && status.kind === 'ready';
  const isBusy =
    status.kind === 'checking' || status.kind === 'downloading' || status.kind === 'loading';

  const busyLabel =
    status.kind === 'downloading'
      ? `Downloading Llama model… ${status.progress}%`
      : status.kind === 'loading'
        ? 'Loading Llama model…'
        : 'Preparing Llama…';

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={88}
    >
      <View style={[styles.banner, { borderBottomColor: theme.card }]}>
        {isBusy ? (
          <View style={styles.bannerRow}>
            <ActivityIndicator color={theme.text} />
            <Text style={[styles.bannerOk, { color: theme.text }]}>{busyLabel}</Text>
          </View>
        ) : status.kind === 'ready' ? (
          <View style={[styles.bannerRow, { justifyContent: 'space-between' }]}>
            <Text style={[styles.bannerOk, { color: theme.subtext }]}>{status.label}</Text>
            {messages.length > 0 && !sending && (
              <Pressable onPress={handleClearHistory}>
                <Text style={[styles.clearBtnText, { color: theme.muted }]}>Clear</Text>
              </Pressable>
            )}
          </View>
        ) : (
          <View style={styles.bannerCol}>
            <Text style={[styles.bannerErr, { color: theme.dangerText }]}>{status.reason}</Text>
            <Pressable
              style={[styles.fallbackBtn, { backgroundColor: theme.card }]}
              onPress={() => void enableLlama()}
            >
              <Text style={[styles.fallbackBtnText, { color: theme.text }]}>Retry Llama</Text>
            </Pressable>
          </View>
        )}
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: theme.muted }]}>
            Ask anything. Replies stay on this device.
          </Text>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.role === 'user'
                ? [styles.bubbleUser, { backgroundColor: theme.btnBg }]
                : [styles.bubbleAi, { backgroundColor: theme.card }],
            ]}
          >
            <Text
              style={[
                styles.bubbleText,
                { color: item.role === 'user' ? theme.btnText : theme.text },
              ]}
            >
              {item.content || (sending ? '…' : '')}
            </Text>
          </View>
        )}
      />

      <View style={[styles.composer, { borderTopColor: theme.card }]}>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: theme.card, color: theme.text },
          ]}
          value={input}
          onChangeText={setInput}
          placeholder="Message"
          placeholderTextColor={theme.muted}
          editable={status.kind === 'ready' && !sending}
          multiline
        />
        {sending ? (
          <Pressable
            style={[styles.stop, { backgroundColor: theme.dangerText }]}
            onPress={stop}
          >
            <Text style={styles.stopText}>Stop</Text>
          </Pressable>
        ) : (
          <Pressable
            style={[
              styles.send,
              { backgroundColor: theme.btnBg },
              !canSend && styles.sendDisabled,
            ]}
            onPress={() => void send()}
            disabled={!canSend}
          >
            <Text style={[styles.sendText, { color: theme.btnText }]}>Send</Text>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  banner: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bannerCol: {
    gap: 10,
  },
  bannerOk: {
    fontSize: 13,
    flexShrink: 1,
  },
  bannerErr: {
    fontSize: 13,
  },
  stop: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  stopText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  clearBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  fallbackBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  fallbackBtnText: {
    fontWeight: '600',
    fontSize: 13,
  },
  list: {
    padding: 16,
    gap: 10,
    flexGrow: 1,
  },
  empty: {
    textAlign: 'center',
    marginTop: 40,
  },
  bubble: {
    maxWidth: '86%',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bubbleUser: {
    alignSelf: 'flex-end',
  },
  bubbleAi: {
    alignSelf: 'flex-start',
  },
  bubbleText: {
    fontSize: 16,
  },
  composer: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  send: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sendDisabled: {
    opacity: 0.4,
  },
  sendText: {
    fontWeight: '700',
  },
});
