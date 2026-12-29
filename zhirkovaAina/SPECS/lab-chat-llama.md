Жиркова Аина — Пара 6 (Chat на Llama)

Expo + TypeScript, on-device LLM (Llama Qwen 0.5B) без облачного API.

## Запуск / сборка

- Native build (не Expo Go):
  - Android: `eas build --platform android --profile preview`
  - iOS (на macOS): `npx expo run:ios`

## Пара 6

- [x] Native build Android через EAS Build (APK, не Expo Go)
- [x] New Architecture + plugin `llama.rn`
- [x] Полифиллы для AI SDK (`src/polyfills.ts`, импорт первой строкой в `index.ts`)
- [x] `ChatScreen`: автозагрузка Llama (Qwen 0.5B), `streamText` + fallback `generateText`
- [x] `SPECS/lab-chat-llama.md`
- Чем пользовался (ИИ / сам): ИИ + самостоятельная отладка сборки