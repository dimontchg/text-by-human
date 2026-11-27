# Текст по-человечески

Веб-приложение, которое делает сложные тексты (научные статьи, учебники, методички, юридические документы) понятными для студентов 16–25 лет, сохраняя все факты, числа, даты, имена и формулы.

## Стек технологий

- **Frontend:** Next.js 15 (App Router, TypeScript strict), Tailwind CSS, Zustand, React Hook Form + Zod, Lucide React
- **Backend:** Next.js API Routes, Prisma ORM (SQLite в локальной разработке / PostgreSQL в production), NextAuth.js
- **Парсинг и OCR:** `pdf-parse` (до 20 стр.), `mammoth` (DOCX до 20 стр.), `tesseract.js` (OCR фото), `cheerio` + `@mozilla/readability` (URL)
- **AI:** OpenRouter API (`nvidia/nemotron-3-ultra-550b-a55b:free`) через OpenAI SDK только на сервере

## Быстрый старт (локальная разработка)

1. Скопируйте переменные окружения и добавьте свой ключ `OPENROUTER_API_KEY` в `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Установите зависимости:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Инициализируйте базу данных и тестового пользователя (`student@example.com` / `Student123!`):
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```
4. Запустите сервер разработки:
   ```bash
   npm run dev
   ```

## Переменные окружения

| Переменная | Описание |
|---|---|
| `DATABASE_URL` | Строка подключения к БД (`file:./dev.db` для SQLite или `postgresql://...` для Postgres) |
| `OPENROUTER_API_KEY` | Ключ OpenRouter API (используется только на сервере, хранится в `.env.local`) |
| `OPENROUTER_BASE_URL` | Базовый URL OpenRouter (`https://openrouter.ai/api/v1`) |
| `OPENROUTER_MODEL` | Модель (`nvidia/nemotron-3-ultra-550b-a55b:free`) |
| `NEXTAUTH_SECRET` | Секрет для подписи JWT-сессий |
| `NEXTAUTH_URL` | URL приложения (`http://localhost:3000`) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Опционально: ключи Google OAuth |
| `STORAGE_DRIVER` / `UPLOAD_DIR` | Локальная папка `./uploads` или `s3` |
| `VK_BOT_TOKEN` | Ключ доступа сообщества ВКонтакте (хранится только в `.env.local`) |
| `VK_GROUP_ID` | Числовой ID сообщества ВКонтакте |
| `VK_NOTIFY_PEER_ID` | Опционально: `peer_id` чата или пользователя ВК для автоуведомлений о запросах |

## Бот ВКонтакте (Long Poll API)

Бот отслеживает запросы к ИИ (кто, время, потраченные токены) и отвечает на команды в сообщениях сообщества (`статистика`, `сегодня`, `помощь`):

```bash
npm run vk:bot
```

## Тесты

```bash
npm test          # Unit и integration тесты (Jest)
npm run test:e2e  # E2E тесты (Playwright)
npm run lint      # ESLint
npm run build     # Production-сборка
```

## Деплой (Vercel + Managed PostgreSQL)

1. В `prisma/schema.prisma` переключите `provider = "postgresql"` и укажите `DATABASE_URL` от Managed PostgreSQL (Neon, Supabase, RDS или `docker-compose.yml`).
2. Добавьте переменные окружения в настройках проекта Vercel.
3. Выполните `npx prisma migrate deploy`.
