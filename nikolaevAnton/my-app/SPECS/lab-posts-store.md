Цель: список постов и CRUD работают через глобальный стор Zustand.

Стек: Expo + TypeScript, zustand, API курса.
Стор: store/postsStore.ts — usePostsStore { posts, loading, error, fetchPosts(), addPost(), editPost(), removePost() }.
Поведение:
- PostsListScreen при открытии вызывает fetchPosts, pull-to-refresh тоже;
- loading → индикатор, error → текст ошибки и кнопка «Повторить»;
- addPost: POST, новый пост добавляется в начало posts;
- editPost: PUT, пост заменяется в posts по id;
- removePost: DELETE (204, без res.json), пост убирается из posts;
- PostViewScreen берёт пост из стора по id (селектор);
- после create/edit/delete → goBack, список уже актуален.
Ограничения: экраны не вызывают fetch напрямую, только экшены стора. Селекторы, не весь стор.
Готово, если: создал/изменил/удалил пост — список обновился сразу, без перезагрузки.
Не делаем: пагинацию, оптимистичные обновления с откатом (это плюс в ДЗ).