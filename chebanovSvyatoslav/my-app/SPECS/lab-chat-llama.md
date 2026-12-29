# Lab: Chat на Llama (on-device)

## Цель
Экран ChatScreen отвечает on-device LLM без облачного API.

## Стек
Expo + TypeScript, @react-native-ai/llama, llama.rn, ai (streamText/generateText).
Сборка: npx expo run:ios / run:android (dev client), plugin llama.rn.
НЕ Expo Go.

## Модель
Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf

## Поведение
- При mount автоматически download/prepare Llama
- Баннер: downloading % / loading / ready / error + Retry
- Список сообщений user/assistant
- Send → streamText (fullStream text-delta), пустой стрим → generateText
- Ошибка → текст в пузыре ассистента
- Ответы только on-device, без OpenAI и учебного Go API

## Готово, если
- [ ] После загрузки модели вопрос даёт непустой ответ
- [ ] Баннер статуса понятен
- [ ] Повторный запуск без полного скачивания (кэш)

## Не делаем
- Обязательный Apple Intelligence
- Историю на сервере
- Мультимодальность