# Жиркова Айна — Пара 6 (Chat на Llama)

Expo + TypeScript, on-device LLM (Llama Qwen 0.5B) без облачного API.

## Как собрать и запустить

- Native build (не Expo Go):
  - Android: `eas build --platform android --profile preview`
  - iOS (на macOS): `npx expo run:ios`
- После установки приложения: вкладка **Chat**, модель скачивается автоматически при первом запуске.

## Пара 6

- [x] Native build Android через EAS Build (APK, не Expo Go)
- [x] New Architecture + plugin `llama.rn`
- [x] Полифиллы для AI SDK (`src/polyfills.ts`, импорт первой строкой в `index.ts`)
- [x] `ChatScreen`: автозагрузка Llama (Qwen 0.5B), `streamText` + fallback `generateText`
- [x] `SPECS/lab-chat-llama.md`
- iOS: код готов (`ios.bundleIdentifier` в `app.json`), сборка требует macOS/Xcode
- Чем пользовался (ИИ / сам): ИИ + самостоятельная отладка сборки