# Пара 6 · Chat на Llama

```text
Цель: экран ChatScreen отвечает on-device LLM без облачного API.

Стек: Expo + TypeScript, @react-native-ai/llama, llama.rn, ai (streamText/generateText).
Сборка: npx expo run:ios (dev client), New Architecture, plugin llama.rn. Не Expo Go.
Модель: Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf
Поведение:
- при mount автоматически download/prepare Llama;
- баннер: downloading % / loading / ready / error + Retry;
- список сообщений user/assistant;
- Send → streamText (fullStream text-delta), пустой стрим → generateText;
- ошибка → текст в пузыре ассистента;
- ответы только on-device, без OpenAI и учебного Go API.
Готово, если: после загрузки модели вопрос на русском/английском даёт непустой ответ на симуляторе или устройстве.
Не делаем: обязательный Apple Intelligence, историю на сервере, мультимодальность.
```

## Как устроено

- `src/polyfills.ts` импортируется первым в `index.ts`: в Hermes нет `ReadableStream` и `structuredClone`, без них AI SDK падает.
- Всё про модель в `src/llm.ts`: `isModelDownloaded` → `downloadModel` (с процентами) → `llama.languageModel(path)` → `prepare()`. Второй раз модель не качается, берётся с телефона.
- `liveStore` хранит то, что происходит сейчас (состояние модели и ответ, который печатается), `chatStore` хранит переписку и сохраняет её на телефоне.
- Пока модель не готова, поле и кнопка неактивны.
- В Expo Go вместо чата показывается `ChatStubScreen`, остальные вкладки работают как обычно.
- В `streamText` уходит вопрос и столько последних сообщений, сколько влезает в 2048 токенов. Пузырь дописывается по кусочкам из `fullStream`. Если стрим пустой, делаю `generateText`.
- «Стоп» обрывает ответ, готовая часть остаётся. После ошибки есть «Повторить», «Очистить» стирает переписку.
- На iOS 27 сборка падала при запуске, потому что в шаблоне Expo 57 нет сцен. Это чинит `plugins/withScene.js`.

Файлы: `src/screens/ChatScreen.tsx`, `src/llm.ts`, `src/store/liveStore.ts`, `src/store/chatStore.ts`, `src/polyfills.ts`, `index.ts`, `app.json` (plugin `llama.rn`).
