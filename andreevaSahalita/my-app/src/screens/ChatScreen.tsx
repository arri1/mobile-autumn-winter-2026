import { useEffect, useRef, useState } from 'react';
import {
    View, Text, TextInput, Pressable, FlatList, StyleSheet, ActivityIndicator,
} from 'react-native';
import { streamText, generateText } from 'ai';
import { llama, downloadModel, isModelDownloaded } from '@react-native-ai/llama';

const MODEL_ID = 'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';

type Msg = { id: string; role: 'user' | 'assistant'; content: string };

export default function ChatScreen() {
    const [messages, setMessages] = useState<Msg[]>([]);
    const [input, setInput] = useState('');
    const [status, setStatus] = useState<'downloading' | 'loading' | 'ready' | 'error'>('downloading');
    const [progress, setProgress] = useState(0);
    const [errorText, setErrorText] = useState('');
    const modelRef = useRef<any>(null);

    useEffect(() => {
        let cancelled = false;

        async function init() {
            try {
                setStatus('downloading');
                const exists = await isModelDownloaded(MODEL_ID);
                let path: string;
                if (exists) {
                    path = MODEL_ID;
                } else {
                    path = await downloadModel(MODEL_ID, (p: any) => {
                        if (!cancelled) setProgress(Math.round(p.percentage ?? 0));
                    });
                }
                if (cancelled) return;
                setStatus('loading');
                const model = llama.languageModel(path);
                await model.prepare();
                if (cancelled) return;
                modelRef.current = model;
                setStatus('ready');
            } catch (e) {
                if (!cancelled) {
                    setStatus('error');
                    setErrorText(e instanceof Error ? e.message : 'Ошибка загрузки модели');
                }
            }
        }

        init();
        return () => { cancelled = true; };
    }, []);

    async function onSend() {
        const text = input.trim();
        if (!text || status !== 'ready' || !modelRef.current) return;
        setInput('');

        const userMsg: Msg = { id: String(Date.now()), role: 'user', content: text };
        const assistantId = String(Date.now() + 1);
        const assistantMsg: Msg = { id: assistantId, role: 'assistant', content: '' };
        setMessages(prev => [...prev, userMsg, assistantMsg]);

        try {
            const history = [...messages, userMsg].map(m => ({
                role: m.role as 'user' | 'assistant',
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

            if (!full) {
                const { text: fallback } = await generateText({
                    model: modelRef.current,
                    system: 'Be concise.',
                    messages: history,
                });
                setMessages(prev =>
                    prev.map(m => (m.id === assistantId ? { ...m, content: fallback } : m))
                );
            }
        } catch (e) {
            const err = e instanceof Error ? e.message : 'Ошибка генерации';
            setMessages(prev =>
                prev.map(m => (m.id === assistantId ? { ...m, content: `Ошибка: ${err}` } : m))
            );
        }
    }

    const canSend = input.trim() !== '' && status === 'ready';

    return (
        <View style={styles.container}>
            <View style={styles.banner}>
                <Text style={styles.bannerText}>
                    {status === 'downloading' && `Скачивание ${progress}%`}
                    {status === 'loading' && 'Загрузка модели…'}
                    {status === 'ready' && 'On-device · Llama (Qwen 0.5B)'}
                    {status === 'error' && `Ошибка: ${errorText}`}
                </Text>
                {status === 'loading' && <ActivityIndicator size="small" />}
            </View>

            <FlatList
                data={messages}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => (
                    <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
                        <Text style={styles.bubbleText}>{item.content || '…'}</Text>
                    </View>
                )}
            />

            <View style={styles.inputRow}>
                <TextInput
                    style={styles.input}
                    placeholder="Спроси что-нибудь…"
                    value={input}
                    onChangeText={setInput}
                    editable={status === 'ready'}
                />
                <Pressable
                    style={[styles.sendBtn, !canSend && styles.sendBtnDisabled]}
                    onPress={onSend}
                    disabled={!canSend}
                >
                    <Text style={styles.sendBtnText}>Send</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    banner: {
        padding: 12,
        backgroundColor: '#f2f2f2',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    bannerText: { fontSize: 14, fontWeight: '500' },
    list: { padding: 12, gap: 8 },
    bubble: { padding: 12, borderRadius: 14, maxWidth: '85%' },
    userBubble: { backgroundColor: '#111', alignSelf: 'flex-end' },
    assistantBubble: { backgroundColor: '#eee', alignSelf: 'flex-start' },
    bubbleText: { fontSize: 15 },
    inputRow: {
        flexDirection: 'row',
        padding: 12,
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 10,
        padding: 10,
        fontSize: 15,
    },
    sendBtn: {
        backgroundColor: '#111',
        paddingHorizontal: 18,
        borderRadius: 10,
        justifyContent: 'center',
    },
    sendBtnDisabled: { opacity: 0.4 },
    sendBtnText: { color: '#fff', fontWeight: '600' },
});