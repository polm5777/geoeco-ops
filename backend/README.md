# Backend

Стек:

- NestJS
- PostgreSQL
- Prisma
- JWT
- локальное хранение фото в `backend/uploads`

## Быстрый запуск

1. Установить PostgreSQL и создать БД `geoeco_ops`.
2. Скопировать `backend/.env.example` в `backend/.env`.
3. Проверить `DATABASE_URL`.
4. Выполнить:

```bash
npm install
npm run prisma:generate
npx prisma db push
npm run prisma:seed
npm run start:dev
```

API будет доступен на `http://127.0.0.1:4000/api`.

## Демо-учетки

- `рук01 / Рук2026!`
- `поле01 / Поле2026!`
- `аналитик01 / Аналитика2026!`
