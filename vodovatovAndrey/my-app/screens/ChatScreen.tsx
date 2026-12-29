import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { streamText, generateText } from "ai";
import { initializeLlama } from "../services/llamaService";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type Status = "downloading" | "loading" | "ready" | "error";

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");

  const [status, setStatus] = useState<Status>("loading");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const [model, setModel] = useState<Awaited<
    ReturnType<typeof initializeLlama>
  > | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);

  // Загрузка модели
  const loadModel = async () => {
    try {
      setError("");
      setStatus("downloading");
      setProgress(0);

      const loadedModel = await initializeLlama((value) => {
        setProgress(value);
      });

      setStatus("loading");

      setModel(loadedModel);
      setStatus("ready");
    } catch (err) {
      console.error("Ошибка загрузки Llama:", err);

      setError(
        err instanceof Error ? err.message : "Не удалось загрузить модель",
      );

      setStatus("error");
    }
  };

  // Автоматическая загрузка при открытии экрана
  useEffect(() => {
    loadModel();
  }, []);

  // Отправка сообщения
  const sendMessage = async () => {
    const text = input.trim();

    if (!text || !model || isGenerating) {
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    };

    const assistantId = `${Date.now()}_assistant`;

    const assistantMessage: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
    };

    const updatedMessages = [...messages, userMessage];

    setMessages([...updatedMessages, assistantMessage]);
    setInput("");
    setIsGenerating(true);

    try {
      const result = streamText({
        model,
        system: "Ты полезный ИИ-ассистент. Отвечай понятно и кратко.",
        messages: updatedMessages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      });

      let answer = "";

      // Получаем ответ постепенно
      for await (const part of result.fullStream) {
        if (part.type === "text-delta") {
          answer += part.text;

          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantId
                ? { ...message, content: answer }
                : message,
            ),
          );
        }
      }

      // Если поток не вернул текст, используем обычную генерацию
      if (!answer.trim()) {
        const fallback = await generateText({
          model,
          system: "Ты полезный ИИ-ассистент. Отвечай понятно и кратко.",
          messages: updatedMessages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        });

        answer = fallback.text;

        setMessages((prev) =>
          prev.map((message) =>
            message.id === assistantId
              ? { ...message, content: answer }
              : message,
          ),
        );
      }
    } catch (err) {
      console.error("Ошибка генерации:", err);

      const errorText =
        err instanceof Error ? err.message : "Ошибка генерации ответа";

      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantId
            ? { ...message, content: `Ошибка: ${errorText}` }
            : message,
        ),
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Текст статуса модели
  const getStatusText = () => {
    switch (status) {
      case "downloading":
        return `Скачивание модели: ${progress.toFixed(1)}%`;

      case "loading":
        return "Загрузка модели в память...";

      case "ready":
        return "On-device · Llama (Qwen 0.5B)";

      case "error":
        return "Ошибка загрузки модели";
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Статус модели */}
      <View style={styles.status}>
        <View style={styles.statusRow}>
          {status !== "ready" && status !== "error" && (
            <ActivityIndicator color="#111" />
          )}

          <Text style={styles.statusText}>{getStatusText()}</Text>
        </View>

        {status === "error" && (
          <>
            <Text style={styles.errorText}>{error}</Text>

            <TouchableOpacity style={styles.retryButton} onPress={loadModel}>
              <Text style={styles.retryText}>Повторить загрузку</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Сообщения */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messageList}
        renderItem={({ item }) => (
          <View
            style={[
              styles.message,
              item.role === "user"
                ? styles.userMessage
                : styles.assistantMessage,
            ]}
          >
            <Text style={styles.messageText}>{item.content || "..."}</Text>
          </View>
        )}
      />

      {/* Поле ввода */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder={
            status === "ready"
              ? "Введите сообщение..."
              : "Дождитесь загрузки модели"
          }
          editable={status === "ready" && !isGenerating}
          multiline
        />

        <TouchableOpacity
          style={[
            styles.sendButton,
            (status !== "ready" || isGenerating) && styles.disabledButton,
          ]}
          onPress={sendMessage}
          disabled={status !== "ready" || isGenerating}
        >
          <Text style={styles.sendText}>
            {isGenerating ? "..." : "Отправить"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFDF7",
    padding: 15,
  },
  status: {
    padding: 12,
    backgroundColor: "#FFD21F",
    borderWidth: 2,
    borderColor: "#111",
    borderRadius: 10,
    marginBottom: 10,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  statusText: {
    fontWeight: "bold",
    color: "#111",
  },
  errorText: {
    marginTop: 8,
    color: "#B00020",
  },
  retryButton: {
    marginTop: 10,
    padding: 10,
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderColor: "#111",
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  retryText: {
    fontWeight: "bold",
  },
  messageList: {
    paddingVertical: 15,
    flexGrow: 1,
  },
  message: {
    padding: 12,
    borderWidth: 2,
    borderColor: "#111",
    borderRadius: 12,
    marginBottom: 10,
    maxWidth: "85%",
  },
  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: "#FFD21F",
  },
  assistantMessage: {
    alignSelf: "flex-start",
    backgroundColor: "#FFF",
  },
  messageText: {
    color: "#111",
    fontSize: 16,
  },
  inputContainer: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  input: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#111",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#FFF",
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: "#FFD21F",
    borderWidth: 2,
    borderColor: "#111",
    borderRadius: 10,
    padding: 12,
  },
  disabledButton: {
    opacity: 0.5,
  },
  sendText: {
    fontWeight: "bold",
    color: "#111",
  },
});
