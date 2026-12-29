import { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    FlatList,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { streamText, generateText } from 'ai';
import { llama, downloadModel, isModelDownloaded } from '@react-native-ai/llama';

const MODEL_URI =
    'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';

type ChatMessage = {
    id: string;
    role: 'user' | 'assistant';
    content: string;
};

export default function ChatScreen() {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [status, setStatus] = useState<'downloading' | 'loading' | 'ready' | 'error'>('downloading');
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [sending, setSending] = useState(false);
    const modelRef = useRef<any>(null);

    async function loadModel() {
        setStatus('downloading');
        setError(null);
        try {
            let path: string;
            if (await isModelDownloaded(MODEL_URI)) {
                path = await downloadModel(MODEL_URI);
            } else {
                path = await downloadModel(MODEL_URI, (p: number) => {
                    setProgress(Math.round(p * 100));
                });
            }

            setStatus('loading');
            const model = llama.languageModel(path);
            await model.prepare();
            modelRef.current = model;
            setStatus('ready');
        } catch (e) {
            setStatus('error');
            setError(e instanceof Error ? e.message : 'Failed to load model');
        }
    }

    useEffect(() => {
        loadModel();
    }, []);

    async function onSend() {
        const text = input.trim();
        if (!text || sending || status !== 'ready' || !modelRef.current) return;

        const userMsg: ChatMessage = {
            id: String(Date.now()),
            role: 'user',
            content: text,
        };
        const assistantId = String(Date.now() + 1);
        const assistantMsg: ChatMessage = {
            id: assistantId,
            role: 'assistant',
            content: '',
        };

        setMessages(prev => [...prev, userMsg, assistantMsg]);
        setInput('');
        setSending(true);

        try {
            const history = [...messages, userMsg].map(m => ({
                role: m.role,
                content: m.content,
            }));

            const result = streamText({
                model: modelRef.current,
                system: 'Be concise. Answer in the same language as the question.',
                messages: history,
            });

            let full = '';
            for await (const part of result.fullStream) {
                if (part.type === 'text-delta') {
                    full += part.text;
                    setMessages(prev =>
                        prev.map(m => (m.id === assistantId ? { ...m, content: full } : m))
                    );
                }
            }

            if (!full.trim()) {
                // fallback: åñëè ñòðèì ïóñòîé
                const gen = await generateText({
                    model: modelRef.current,
                    system: 'Be concise.',
                    messages: history,
                });
                setMessages(prev =>
                    prev.map(m => (m.id === assistantId ? { ...m, content: gen.text } : m))
                );
            }
        } catch (e) {
            setMessages(prev =>
                prev.map(m =>
                    m.id === assistantId
                        ? { ...m, content: e instanceof Error ? e.message : 'Error' }
                        : m
                )
            );
        } finally {
            setSending(false);
        }
    }

    const ready = status === 'ready';

    return (
        <View style={styles.container}>
            <View style={styles.banner}>
                {status === 'downloading' && (
                    <Text>Downloading model… {progress}%</Text>
                )}
                {status === 'loading' && (
                    <View style={styles.row}>
                        <ActivityIndicator />
                        <Text style={styles.bannerText}>Loading Llama…</Text>
                    </View>
                )}
                {status === 'ready' && (
                    <Text style={styles.bannerText}>On-device · Llama (Qwen 0.5B)</Text>
                )}
                {status === 'error' && (
                    <View style={styles.row}>
                        <Text style={styles.errorText}>{error}</Text>
                        <Pressable style={styles.retryBtn} onPress={loadModel}>
                            <Text style={styles.retryText}>Retry</Text>
                        </Pressable>
                    </View>
                )}
            </View>

            <FlatList
                data={messages}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => (
                    <View
                        style={[
                            styles.bubble,
                            item.role === 'user' ? styles.userBubble : styles.assistantBubble,
                        ]}
                    >
                        <Text style={styles.bubbleText}>{item.content}</Text>
                    </View>
                )}
            />

            <View style={styles.inputRow}>
                <TextInput
                    style={styles.input}
                    placeholder="Ask something…"
                    value={input}
                    onChangeText={setInput}
                    editable={ready && !sending}
                />
                <Pressable
                    style={[styles.sendBtn, (!ready || sending) && styles.sendBtnDisabled]}
                    onPress={onSend}
                    disabled={!ready || sending}
                >
                    <Text style={styles.sendText}>{sending ? '…' : 'Send'}</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    banner: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        alignItems: 'center',
    },
    bannerText: { fontSize: 14, fontWeight: '600', marginLeft: 8 },
    row: { flexDirection: 'row', alignItems: 'center' },
    errorText: { color: '#c00', marginRight: 12 },
    retryBtn: { backgroundColor: '#111', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    retryText: { color: '#fff', fontWeight: '600' },
    list: { padding: 12, gap: 8 },
    bubble: { padding: 10, borderRadius: 12, maxWidth: '85%' },
    userBubble: { backgroundColor: '#111', alignSelf: 'flex-end' },
    assistantBubble: { backgroundColor: '#eee', alignSelf: 'flex-start' },
    bubbleText: { color: '#000' },
    inputRow: {
        flexDirection: 'row',
        padding: 8,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        gap: 8,
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    sendBtn: {
        backgroundColor: '#111',
        borderRadius: 10,
        paddingHorizontal: 16,
        justifyContent: 'center',
    },
    sendBtnDisabled: { opacity: 0.4 },
    sendText: { color: '#fff', fontWeight: '600' },
});