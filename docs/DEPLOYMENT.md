# Деплой на Vercel

Пошаговая инструкция по развёртыванию приложения на [Vercel](https://vercel.com).

## Требования

- Аккаунт [Vercel](https://vercel.com) (можно через GitHub)
- Готовый проект Supabase с выполненной миграцией `supabase/migrations/init.sql`
- API-ключ [OpenAI](https://platform.openai.com/api-keys)

## 1. Подключение репозитория

1. Залейте код в GitHub / GitLab / Bitbucket (если ещё не сделано).
2. Войдите на [vercel.com](https://vercel.com) и нажмите **Add New… → Project**.
3. Импортируйте репозиторий. Vercel определит **Next.js** и подставит:
   - **Build Command:** `next build` (или из `package.json`)
   - **Output Directory:** стандартный для Next.js (не меняйте)
   - **Install Command:** `npm install` (или `pnpm`/`yarn` по желанию)
4. Не нажимайте Deploy — сначала задайте переменные окружения.

## 2. Переменные окружения

В настройках проекта: **Settings → Environment Variables**. Добавьте для окружений **Production**, **Preview** (и при необходимости **Development**):

| Variable | Description | Секрет? |
|----------|-------------|--------|
| `OPENAI_API_KEY` | Ключ OpenAI ([API Keys](https://platform.openai.com/api-keys)) для чата и PII | Да |
| `NEXT_PUBLIC_SUPABASE_URL` | URL проекта Supabase (Dashboard → Settings → API) | Нет |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon (public) ключ Supabase | Нет (публичный, но лучше не светить в логах) |

- Для секретов включите **Encrypt** (галочка при сохранении).
- После добавления переменных запустите **Redeploy** текущего деплоя, чтобы они подхватились.

## 3. Supabase

- **Миграция:** таблицы `chat` и `message` должны уже существовать. Если нет — в [Supabase SQL Editor](https://supabase.com/dashboard) выполните содержимое `supabase/migrations/init.sql` (см. [DATABASE.md](DATABASE.md)).
- **Доступ:** по умолчанию Supabase принимает запросы с любого origin. Если вы ограничиваете разрешённые URL (например, для Auth), добавьте домен Vercel:
  - Production: `https://your-project.vercel.app`
  - Preview: при необходимости `https://*.vercel.app` или конкретные preview-URL.

## 4. Деплой

1. Нажмите **Deploy** (или сделайте push в ветку, если включён деплой по коммитам).
2. Дождитесь окончания сборки. При успехе получите ссылку вида `https://<project>-<team>.vercel.app`.
3. Откройте приложение: создайте новый чат и отправьте сообщение — проверьте стриминг и сохранение в Supabase (сайдбар, история).

## 5. Ограничения Vercel (тарифы)

| План | Лимит выполнения serverless-функции |
|------|-------------------------------------|
| **Hobby** | 10 секунд |
| **Pro** | 60 сек (по умолчанию), до 300 сек в настройках |

В проекте для `/api/chat` задано `maxDuration = 30` секунд (долгий стриминг). На плане **Hobby** ответ может обрываться после 10 секунд. Варианты:

- Оставить как есть и учитывать обрезку на Hobby, или
- Перейти на **Pro** для полного стриминга до 30 сек, или
- Уменьшить `maxDuration` в `src/app/api/chat/route.ts` до `10`, если нужен только Hobby.

## 6. Проверка после деплоя

- [ ] Главная страница открывается, сайдбар загружается.
- [ ] Новый чат создаётся, первое сообщение стримится.
- [ ] Сообщения сохраняются: после перезагрузки чат виден в сайдбаре, история сообщений подгружается на `/chat/[id]`.
- [ ] PII в ответах ассистента показывается как спойлеры (размыто, по клику «Показать»).

## Полезные ссылки

- [Vercel: Environment Variables](https://vercel.com/docs/projects/environment-variables)
- [Vercel: Serverless Function Duration](https://vercel.com/docs/functions/serverless-functions/runtimes#max-duration)
- [Supabase: API Settings](https://supabase.com/dashboard/project/_/settings/api)
