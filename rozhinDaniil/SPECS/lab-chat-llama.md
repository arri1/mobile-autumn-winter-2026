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

## Дополнение для браузера

Через localhost или HTTPS вкладка Chat использует wllama и WebAssembly с той же GGUF-моделью. При первом открытии отображается прогресс скачивания. После загрузки ответ выводится по частям, генерацию можно остановить. При перезагрузке страницы в том же профиле браузера используется кэш. Вход в приложение остаётся через учебный API.
