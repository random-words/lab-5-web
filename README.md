# Лабораторна робота Next.js. Варіант 7 «Музична група»

## Реалізовано

- App Router
- SQLite-база даних у файлі `data/music-groups.sqlite` через `sql.js`
- REST API через Route Handlers
- CRUD для музичних груп
- Валідація на клієнті й сервері
- Confirm перед видаленням
- Пошук
- Сортування
- TypeScript
- Зручний інтерфейс

## Маршрути інтерфейсу

- `/` — головна сторінка
- `/groups` — список музичних груп, пошук, сортування, видалення
- `/groups/new` — додавання
- `/groups/[id]` — перегляд одного запису
- `/groups/[id]/edit` — редагування

## API

- `GET /api/groups`
- `GET /api/groups?q=...&sort=...`
- `POST /api/groups`
- `GET /api/groups/[id]`
- `PUT /api/groups/[id]`
- `DELETE /api/groups/[id]`

## Запуск

```bash
npm install
npm run dev
```

SQLite-база `data/music-groups.sqlite` вже додається в проєкт після запуску `npm run db:reset`.

Для перезапису початкових даних:

```bash
npm run db:reset
```

## Перевірка

```bash
npm run typecheck
npm run build
```
