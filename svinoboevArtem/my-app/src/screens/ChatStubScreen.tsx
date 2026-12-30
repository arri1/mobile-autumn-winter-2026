import { EmptyState, Screen } from '../ui';

// Показывается в Expo Go вместо чата: там нет нативного модуля llama.
export default function ChatStubScreen() {
  return (
    <Screen>
      <EmptyState
        title="Чат работает в сборке"
        description={'В Expo Go нет модуля Llama. Собери приложение командой npx expo run:ios, и чат откроется.'}
      />
    </Screen>
  );
}
