# Пара 7 · Основы Zustand

```bash
npx expo install zustand
```

## Первый стор — `store/counterStore.ts`

```ts
import { create } from 'zustand';

type CounterState = {
  count: number;
  inc: () => void;
  reset: () => void;
};

export const useCounterStore = create<CounterState>()((set) => ({
  count: 0,
  inc: () => set((s) => ({ count: s.count + 1 })),
  reset: () => set({ count: 0 }),
}));
```

- `create<T>()(...)` — двойные скобки нужны для правильного вывода типов в TS.
- `set` **сливает** объект с текущим state (не надо копировать всё руками).
- Экшены лежат в самом сторе — рядом с данными.

## Использование в компоненте

```tsx
const count = useCounterStore((s) => s.count);
const inc = useCounterStore((s) => s.inc);

<Pressable onPress={inc}><Text>{count}</Text></Pressable>
```

Положи счётчик на два разных экрана — значение общее.

## Селекторы и ререндеры

```tsx
// ✅ ререндер только когда меняется count
const count = useCounterStore((s) => s.count);

// ⚠️ ререндер при ЛЮБОМ изменении стора
const store = useCounterStore();

// ❌ новый объект каждый раз → бесконечный ререндер
const { count, inc } = useCounterStore((s) => ({ count: s.count, inc: s.inc }));

// ✅ несколько полей — через useShallow
import { useShallow } from 'zustand/react/shallow';
const { count, inc } = useCounterStore(useShallow((s) => ({ count: s.count, inc: s.inc })));
```

## `get` и async-экшены

```ts
create<State>()((set, get) => ({
  items: [],
  loading: false,
  load: async () => {
    if (get().loading) return;
    set({ loading: true });
    const items = await fetchItems();
    set({ items, loading: false });
  },
}));
```

## Вне компонентов — `getState()`

В `api.ts` хуки вызывать нельзя, но стор доступен:

```ts
const token = useAuthStore.getState().token;
```

## Persist

```ts
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

create<State>()(
  persist(
    (set) => ({ /* ... */ }),
    { name: 'counter', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
```

`partialize: (s) => ({ token: s.token })` — сохранять только часть стора.
