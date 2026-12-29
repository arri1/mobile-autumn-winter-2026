import { Ionicons } from '@expo/vector-icons';
import { useHeaderHeight } from '@react-navigation/elements';
import { useNavigation } from '@react-navigation/native';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { useChatStore, type Message } from '../store/chatStore';
import { useLiveStore, type ModelState } from '../store/liveStore';
import { makeStyles, radius, space, type, useColors } from '../theme';
import { Banner, Button } from '../ui';

const EXAMPLES = ['Почему небо голубое?', 'Придумай имя рыжему коту', 'Что делает useEffect?'];

// Пара 6: чат с моделью прямо на телефоне, без сервера. Спека: SPECS/lab-chat-llama.md
// Скачивание и streamText лежат в src/llm.ts, ход ответа в src/store/liveStore.ts.
export default function ChatScreen() {
  const styles = useStyles();
  const c = useColors();
  const navigation = useNavigation();
  const headerHeight = useHeaderHeight();
  const messages = useChatStore((s) => s.messages);
  const clear = useChatStore((s) => s.clear);
  const model = useLiveStore((s) => s.model);
  const busy = useLiveStore((s) => s.busy);
  const { loadModel, ask, retry, stop } = useLiveStore.getState();

  const [text, setText] = useState('');
  const ready = model.kind === 'ready';
  const canSend = ready && !busy && text.trim() !== '';
  const last = messages.at(-1);
  // ответ не получился, его остановили или приложение закрыли, пока модель отвечала
  const canRetry = ready && !busy && last && (last.role === 'user' || last.error || last.end === 'stopped');

  // модель скачивается и загружается сама при открытии вкладки
  useEffect(() => {
    loadModel();
  }, [loadModel]);

  useLayoutEffect(() => {
    const askClear = () =>
      Alert.alert('Очистить чат?', 'Все вопросы и ответы сотрутся с телефона.', [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Очистить', style: 'destructive', onPress: clear },
      ]);
    navigation.setOptions({
      headerRight: () =>
        messages.length > 0 && !busy ? (
          <Pressable accessibilityRole="button" hitSlop={12} onPress={askClear} style={styles.clear}>
            <Text style={styles.clearText}>Очистить</Text>
          </Pressable>
        ) : null,
    });
  }, [navigation, messages.length, busy, clear, styles]);

  function send() {
    if (!canSend) return;
    ask(text);
    setText('');
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={headerHeight}
    >
      <ModelStatus model={model} />
      <FlatList
        // inverted держит список у последнего сообщения, поэтому порядок обратный
        inverted={messages.length > 0}
        data={[...messages].reverse()}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        renderItem={({ item }) => <Bubble message={item} />}
        ListHeaderComponent={
          busy ? <LiveBubble /> : canRetry ? <Button label="Повторить" variant="ghost" onPress={retry} /> : null
        }
        ListEmptyComponent={
          <View style={styles.examples}>
            {EXAMPLES.map((question) => (
              <Button
                key={question}
                label={question}
                variant="secondary"
                isDisabled={!ready}
                onPress={() => ask(question)}
              />
            ))}
          </View>
        }
      />
      <View style={styles.composer}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Сообщение"
          placeholderTextColor={c.placeholder}
          accessibilityLabel="Сообщение"
          multiline
          editable={ready}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={busy ? 'Стоп' : 'Отправить'}
          accessibilityState={{ disabled: !busy && !canSend }}
          disabled={!busy && !canSend}
          onPress={busy ? stop : send}
          style={[styles.send, !busy && !canSend && styles.sendOff]}
        >
          <Ionicons name={busy ? 'stop' : 'arrow-up'} size={22} color={c.onAccent} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function ModelStatus({ model }: { model: ModelState }) {
  const styles = useStyles();
  const { loadModel, downloadAgain } = useLiveStore.getState();

  if (model.kind === 'error') {
    return (
      <View style={styles.error}>
        <Banner
          title={model.downloaded ? 'Модель не загрузилась' : 'Модель не скачалась'}
          description={model.message}
          action={{ label: 'Повторить', onPress: model.downloaded ? downloadAgain : loadModel }}
        />
      </View>
    );
  }
  const text = {
    checking: 'проверяю',
    downloading: model.kind === 'downloading' ? `скачиваю ${model.percent}%` : '',
    loading: 'загружаю',
    ready: 'готова',
  }[model.kind];
  return (
    <View style={styles.status} accessible accessibilityLiveRegion="polite">
      {model.kind === 'ready' ? <View style={styles.dot} /> : <ActivityIndicator size="small" />}
      <Text style={styles.statusText}>On-device · Llama (Qwen 0.5B): {text}</Text>
    </View>
  );
}

// Текст ответа меняется 10 раз в секунду, поэтому подписан на него только этот кусочек.
function LiveBubble() {
  const styles = useStyles();
  const text = useLiveStore((s) => s.text);
  return (
    <View style={styles.answer}>
      {text ? <Text style={styles.answerText}>{text}</Text> : <ActivityIndicator accessibilityLabel="Модель думает" />}
    </View>
  );
}

function Bubble({ message }: { message: Message }) {
  const styles = useStyles();
  const { role, text, error, end } = message;
  if (role === 'user') {
    return (
      <View style={styles.question}>
        <Text style={styles.questionText}>{text}</Text>
      </View>
    );
  }
  return (
    <Pressable
      style={styles.answer}
      accessibilityHint="Долгое нажатие копирует ответ"
      onLongPress={async () => {
        await Clipboard.setStringAsync(text);
        Alert.alert('Ответ скопирован');
      }}
    >
      {text !== '' && <Text style={styles.answerText}>{text}</Text>}
      {error && <Text style={styles.errorText}>Ошибка: {error}</Text>}
      {end === 'stopped' && <Text style={styles.note}>Остановлено</Text>}
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  flex: { flex: 1, backgroundColor: c.body },
  clear: { paddingHorizontal: space.lg },
  clearText: { ...type.body, color: c.accentText },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    padding: space.sm,
  },
  statusText: { ...type.small, color: c.textSecondary },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: c.success },
  error: { padding: space.lg, paddingBottom: 0 },
  list: { flexGrow: 1, padding: space.lg, gap: space.md },
  examples: { flex: 1, justifyContent: 'center', gap: space.sm },
  question: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: c.accent,
  },
  questionText: { ...type.body, color: c.onAccent },
  answer: {
    alignSelf: 'flex-start',
    maxWidth: '85%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: space.xs,
    borderRadius: 18,
    backgroundColor: c.surface,
  },
  answerText: { ...type.body, color: c.text },
  errorText: { ...type.body, color: c.errorText },
  note: { ...type.small, color: c.textSecondary },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderTopWidth: 1,
    borderTopColor: c.border,
    backgroundColor: c.surface,
  },
  input: { flex: 1, maxHeight: 120, minHeight: 44, paddingTop: 11, paddingBottom: 11, fontSize: 16, color: c.text },
  send: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.accent,
  },
  sendOff: { opacity: 0.35 },
}));
