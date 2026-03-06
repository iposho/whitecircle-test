# Cursor Rules для kuzyak.in

> **Версия проекта**: 6.4.1  
> **Стек**: Next.js 15.5.9, React 19.2.0, TypeScript 5.9.3, SCSS Modules, Supabase  
> **Архитектура**: Feature-Sliced Design (FSD)

## Общие принципы

- **Язык общения**: Отвечай на русском языке при общении с пользователем
- **Язык кода**: Используй русский язык для комментариев, коммитов и документации в коде
- **Коммиты**: Сообщения коммитов и их описание должны быть на русском языке (кроме префиксов `chore:`, `feat:` и т.д.)
- **Стиль**: Соблюдай существующие конвенции и стиль проекта
- **База данных**: Изменяем схему только в `sql/init.sql` (никаких инкрементальных миграций)
- **Dev сервер**: Порт `5000` (`npm run dev`/`start` уже выставляют порт/host)
- **Стили**: Только SCSS Modules с `@use`; админка — Mantine (допустимы SCSS Modules для кастомов); TailwindCSS запрещён
- **Логирование**: Используй `logger` из `@/shared/utils/logger` вместо `console.error`
- **Иконки**: Используй `lucide-react` для всех иконок
- **Типизация**: Строгая типизация без `any`, валидация внешнего ввода через Zod
- **API**: Используй Supabase хелперы (`createSupabaseServerClient`, `createSupabaseServerComponentClient`, `createSupabaseServerClientPublic`) и ответы `successResponse`/`errorResponse` из `@/shared/utils/apiResponse`
- **Changelog**: Всегда обновляй `CHANGELOG.md` в `[Unreleased]` при изменениях
- **Проверка кода**: Всегда проверяй код линтерами перед коммитом: `npm run lint`, `npm run stylelint --fix`, `npm run test`
- **КРИТИЧНО**: `npm run stylelint` обязателен при изменении SCSS файлов
- **Тесты**: Пиши тесты для новой функциональности

## Архитектура проекта

### Структура папок
- `src/app/` - Next.js App Router (маршруты и страницы)
- `src/features/` - Доменные модули (blog, nap, и т.д.)
- `src/entities/` - Бизнес-сущности (PostCard, MessageCard, TagList)
- `src/shared/` - Переиспользуемый код:
 - `components/` - React компоненты (layout, system, ui, admin)
 - `hooks/` - React хуки
 - `lib/` - Клиенты API, внешние сервисы
 - `styles/` - Глобальные стили, переменные, миксины
 - `utils/` - Вспомогательные функции
 - `types/` - TypeScript типы
 - `constants/` - Константы и конфигурация
- `public/content/` - MDX контент блога
- `docs/` - Документация проекта
- `sql/` - SQL скрипты (единственный источник истины — `init.sql`)

### Принципы организации кода
- Компонентный подход: атомарность, переиспользование, изоляция
- Feature-based организация: доменные сценарии в `features/`
- Разделение ответственности: четкое разделение на слои
- FSD-импорты: `app -> features -> entities -> shared`; `shared` не импортирует выше, фичи не импортируют друг друга
- Path alias: `@/*` указывает на `src/*`

### КРИТИЧЕСКИЕ правила FSD
- ❌ **КРИТИЧНО**: `shared` НЕ МОЖЕТ импортировать из `features`, `entities`, `app` или `widgets`.
- ❌ `features` не должны импортировать друг друга.
- ✅ Если тип нужен в `shared`, перемести его в `src/shared/types/`.
- ✅ Если хук нужен в `shared`, но использует типы из `features`, перемести типы в `shared/types/`.

## TypeScript

### Типизация
- Используй строгую типизацию: `strict: true` в tsconfig.json
- Избегай `any`, используй `unknown` и проверки типов
- Используй `@typescript-eslint/strict` правила
- Всегда типизируй props компонентов через интерфейсы
- Используй утилитные типы: `Partial`, `Pick`, `Omit`

### Примеры типизации
```typescript
interface ComponentProps {
 title: string;
 isVisible?: boolean;
 onToggle: () => void;
}

type Status = 'loading' | 'success' | 'error';
```

## React компоненты

### Стиль написания
- Используй только функциональные компоненты с хуками
- Именуй компоненты в PascalCase
- Создавай один компонент в одном файле
- Экспортируй компоненты через именованный экспорт из `index.ts`
- Используй `export const` для компонентов

### Структура файлов компонента
```
ComponentName/
├── __tests__/
│ └── ComponentName.test.tsx
├── ComponentName.tsx
├── ComponentName.module.scss
└── index.ts
```

### Паттерны
```typescript
// Хуки для состояния
const [isOpen, setIsOpen] = useState(false);

// Кастомные хуки для бизнес-логики
const { data, isLoading } = useLastFm();

// Условный рендеринг
{isVisible && <Component />}

// Props типизация
interface Props {
 title: string;
 onClose: () => void;
}
```

## Стилизация (SCSS)

### SCSS Modules
- Используй SCSS Modules для всех компонентов
- Никаких глобальных CSS библиотек (Tailwind и т.д.)
- Имена файлов: `ComponentName.module.scss`
- Используй BEM-нотацию для классов

### Пример
```scss
// ComponentName.module.scss
.component {
 // Стили компонента
 
 &__element {
 // Элемент
 }
 
 &--modifier {
 // Модификатор
 }
}
```

### Использование переменных
- Импортируй переменные из `src/shared/styles/variables.scss`
- Используй переменные вместо хардкода значений
- Используй миксины из `src/shared/styles/mixins.scss`
- **ВАЖНО**: Используй `@use` вместо устаревшего `@import` (Dart Sass 3.0.0)

```scss
@use '@/shared/styles/variables.scss' as *;

.component {
 color: $primary-color;
 font-size: $font-size-large;
 
 @include breakpoint-mobile {
 font-size: $font-size-small;
 }
}
```

### Правила Stylelint
- **ОБЯЗАТЕЛЬНО** запускай `npm run stylelint` перед коммитом
- Следи за правилом `no-descending-specificity`: селекторы должны идти в порядке возрастания специфичности
- Базовые селекторы (`.class`) должны идти перед составными (`.parent .class`, `.class:hover`)
- Используй современный синтаксис `@use` вместо `@import` для переменных SCSS
- Все SCSS файлы должны проходить проверку stylelint без ошибок

## Next.js

### App Router
- Используй Server Components по умолчанию
- Используй 'use client' для интерактивных компонентов
- Используй Server Actions для мутаций
- Экспортируй metadata для SEO
- Supabase в API/Server Components: только через фабрики клиентов (`createSupabaseServerClient*`), не теряй cookies; не используем ручные `NextResponse.json` без прокидывания cookies

### Структура страниц
```typescript
// app/page.tsx
import { Metadata } from 'next';

export const metadata: Metadata = {
 title: 'Page Title',
 description: 'Page Description',
};

export default function Page() {
 return <div>Content</div>;
}
```

### API Routes
```typescript
// app/api/endpoint/route.ts
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/shared/lib/supabaseServer';
import { successResponse, errorResponse, validationErrorResponse } from '@/shared/utils/apiResponse';
import { logger } from '@/shared/utils/logger';
import { parseJson } from '@/shared/utils/validation';

const schema = z.object({
  field: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await parseJson(request);
    const validatedData = schema.parse(body);

    const { supabase, response } = createSupabaseServerClient({ request });
    
    // Логика API
    const result = await supabase.from('table').insert(validatedData);

    return successResponse(result.data, 200, response);
  } catch (error) {
    logger.error('Error in POST /api/endpoint', { error });
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse('Invalid input');
    }

    return errorResponse(error, 500, 'Internal server error');
  }
}
```

## Безопасность

### Валидация данных
- Всегда валидируй входящие параметры в API
- Используй Zod для валидации схем
- Используй `parseJson` из `@/shared/utils/validation` для безопасного парсинга JSON
- Проверяй типы перед использованием
- Используй `validationErrorResponse` из `@/shared/utils/apiResponse` для ошибок валидации

```typescript
import { parseJson } from '@/shared/utils/validation';
import { validationErrorResponse } from '@/shared/utils/apiResponse';
import { z } from 'zod';

const schema = z.object({
  slug: z.string().min(1),
});

export async function GET(request: NextRequest) {
  try {
    const body = await parseJson(request);
    const validatedData = schema.parse(body);
    // Использование validatedData
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorResponse('Invalid input');
    }
    // Обработка других ошибок
  }
}
```

### Rate Limiting
- Используй rate limiting для API эндпоинтов
- Утилиты в `src/shared/utils/rateLimiter.ts`
- Используй `getClientIP` из `@/shared/utils/rateLimiter` для получения IP клиента

### Админ-авторизация
- Используй `requireAdmin` из `@/shared/utils/adminAuth` для проверки прав администратора
- Используй `forbiddenResponse` из `@/shared/utils/apiResponse` для ответов 403

## Тестирование

### Структура тестов
- Тесты рядом с кодом в `__tests__/` или `*.test.ts(x)`
- Используй Vitest + React Testing Library
- Пиши unit и integration тесты

### Пример теста
```typescript
import { render, screen } from '@testing-library/react';
import { Component } from '@/shared/components/ui/Component';

describe('Component', () => {
 it('renders correctly', () => {
 render(<Component title="Test" />);
 expect(screen.getByText('Test')).toBeInTheDocument();
 });
});
```

## Git и коммиты

### Conventional Commits
Используй формат: `type(scope): description`. Description на русском языке.

### Типы коммитов
- `feat` - новая функциональность
- `fix` - исправление ошибки
- `docs` - изменения в документации
- `style` - форматирование (пробелы, запятые и т.д.)
- `refactor` - рефакторинг кода без изменения поведения
- `test` - добавление или исправление тестов
- `chore` - обновление сборки, зависимостей

## Ветки
- Используй английские названия с префиксами `feature/`, `fix/`, `chore/` и т.д.
- Не используй кириллицу в названиях веток

### Примеры
```bash
git commit -m "feat(auth): add password reset functionality"
git commit -m "fix(blog): correct image aspect ratio on mobile"
git commit -m "docs(readme): update setup instructions"
git commit -m "refactor(header): extract mobile menu logic to hook"
```

## Changelog

### Обязательное обновление CHANGELOG.md
При работе над любой задачей **обязательно** обновляй `CHANGELOG.md`:

1. Добавляй изменения в раздел `[Unreleased]`
2. Используй соответствующую категорию:
 - **Added** — новая функциональность
 - **Changed** — изменения в существующей функциональности
 - **Deprecated** — функциональность, которая скоро будет удалена
 - **Removed** — удалённая функциональность
 - **Fixed** — исправления багов
 - **Security** — исправления уязвимостей

3. Пиши понятные описания для пользователей (не для разработчиков)
4. Группируй связанные изменения вместе

### Примеры записей в Changelog
```markdown
## [Unreleased]

### Added
- Добавлен виджет отображения текущего статуса на главной странице
- Реализована страница управления закладками в админ-панели

### Changed
- Обновлен дизайн формы авторизации для улучшения UX
- Оптимизирована загрузка изображений в блоге

### Fixed
- Исправлена ошибка отображения мобильного меню на iOS Safari
- Устранена проблема с кэшированием данных Last.fm
```

### Когда НЕ обновлять Changelog
- Исправления опечаток в коде или комментариях
- Обновление зависимостей без изменения функциональности
- Рефакторинг без изменения поведения для пользователя
- Изменения в CI/CD конфигурации

## Переменные окружения

### Базовые настройки (обязательные)
- `NEXT_PUBLIC_SUPABASE_URL` - URL проекта Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Public anon key Supabase
- `REVALIDATE_SECRET` - Секрет для `/api/revalidate`
- `NEXT_PUBLIC_SITE_URL` - Публичный URL сайта (RSS, SEO, OG)
- `NEXT_PUBLIC_DISABLE_INDEXING` - `true` для отключения индексации на dev/stage
- `MIDDLEWARE_DEBUG` - Подробные логи middleware в разработке

### Интеграции контента
- `NEXT_PUBLIC_ENABLE_BLOG` - Переключатель секции блога
- `NEXT_PUBLIC_ENABLE_LASTFM` - Управление виджетом Last.fm
- `LASTFM_API_URL` - (опционально) Кастомный endpoint Last.fm API
- `LASTFM_API_KEY` - API ключ для Last.fm (секрет, публичные настройки в админ-панели)
- `NOTION_API_KEY` - API ключ для Notion (секрет, публичные настройки в админ-панели)

### Сервисы и аналитика
- `GOOGLE_SITE_VERIFICATION` - Код подтверждения Google Search Console
- `GOOGLE_SHEETS_PRIVATE_KEY` - Приватный ключ для Google Sheets
- `GOOGLE_SHEETS_CLIENT_EMAIL` - Email для Google Sheets service account
- `GOOGLE_SHEETS_CACHE_TTL` - (опционально) TTL кэша Google Sheets в мс
- `YANDEX_METRIKA_ID` - (опционально) ID счётчика Яндекс.Метрики
- `WAQI_API_TOKEN` - API токен для World Air Quality Index (качество воздуха в Ереване)

### Гостевая книга (reCAPTCHA)
- `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` - Публичный ключ Google reCAPTCHA (Site Key)
- `RECAPTCHA_SECRET_KEY` - Секретный ключ Google reCAPTCHA (Secret Key)

> **Примечание**: Публичные настройки интеграций (Last.fm username, Notion database_id, Google Sheets spreadsheet_id) настраиваются через админ-панель `/admin/settings/integrations`, а не через переменные окружения.

## Команды

### Разработка
- `npm run dev` - запуск dev сервера на порту 5000
- `npm run build` - сборка для продакшена
- `npm run start` - запуск собранного приложения
- `npm run test` - запуск тестов (Vitest)
- `npm run test:watch` - тесты в watch-режиме
- `npm run test:ui` - Vitest UI
- `npm run lint` - проверка ESLint
- `npm run lint:fix` - автоисправление ESLint
- `npm run stylelint` - проверка Stylelint (**обязательно перед коммитом**)

### Важно о Stylelint
- **КРИТИЧНО**: Всегда запускай `npm run stylelint` перед коммитом SCSS изменений
- Ошибки `no-descending-specificity` требуют перестановки селекторов по специфичности
- Используй `@use` вместо устаревшего `@import` для переменных (Dart Sass 3.0.0 deprecation)

## Производительность

### Оптимизации
- Используй `next/image` для изображений
- Используй Static Generation (ISR) для блога
- Кэшируй API запросы через Next.js revalidate
- Минимизируй bundle size

### Примеры оптимизации
```typescript
// Кэширование на 30 секунд
const response = await fetch(url, {
 next: { revalidate: 30 }
});

// Кэширование ответа API
const jsonResponse = successResponse(data);
jsonResponse.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
return jsonResponse;

// Использование next/image для изображений
import Image from 'next/image';
<Image src="/image.jpg" alt="Description" width={800} height={600} />
```

## Документация

### Комментарии в коде
- Пиши комментарии на русском языке
- Не стесняйся использовать TODO для отметок техдолга
- Используй JSDoc для сложных функций и компонентов
- Объясняй почему, а не что

```typescript
/**
 * Компонент для отображения статуса пользователя
 * @param props - Свойства компонента
 */
export const StatusWidget = ({ ...props }: Props) => {
 // Реализация
};
```

### Обновление документации
- При изменении API - обнови `docs/api.md`
- При изменении компонентов - обнови `docs/components.md`
- При добавлении новых фич - обнови соответствующие разделы в `docs/`

## Рабочий процесс

### 1. Анализ
- Проверь `docs/architecture.md` для понимания сложных связей.
- Если меняешь БД — проверь `sql/init.sql`.

### 2. Реализация
- **Иконки**: Используй `lucide-react`.
- **Логи**: Заменяй `console.error` на `logger` из `@/shared/utils/logger`.
- **Стили**: Используй переменные из `@/shared/styles/variables.scss`.
- **Типы**: Избегай `any`, используй `unknown` с проверками или строгие Zod схемы.
- **Дублирование**: Выноси повторяющийся код в `shared/utils/` или `shared/lib/`.
- **API ответы**: Всегда используй `successResponse`/`errorResponse` с передачей `response` для сохранения cookies.

### 3. Проверка
Перед коммитом выполни:
```bash
npm run stylelint --fix
npm run lint
npm run test
```

### 4. Коммит и Changelog
- **Формат**: [Conventional Commits](https://www.conventionalcommits.org/).
- **Changelog**: Обнови `CHANGELOG.md` в секции `[Unreleased]`. Пиши понятно для пользователя.

## Чего избегать

- ❌ Не используй `any` типы
- ❌ Не добавляй глобальные CSS библиотеки (Tailwind и т.д.)
- ❌ Не игнорируй ошибки линтера
- ❌ Не создавай глобальные стили для компонентов приходившись на директиву модуля
- ❌ Не используй классовые компоненты React
- ❌ Не добавляй новые зависимости без обсуждения
- ❌ Не используй устаревший `@import` для SCSS переменных (используй `@use`)
- ❌ Не игнорируй ошибки stylelint, особенно `no-descending-specificity`

## Особенности проекта

### Технологический стек
- **Next.js 15.5.9** (App Router) - React фреймворк
- **React 19.2.0** - UI библиотека
- **TypeScript 5.9.3** - Статическая типизация
- **SCSS Modules** - Стилизация с изоляцией
- **Vitest** - Тестирование
- **ESLint 9+** (flat config) - Линтинг TypeScript/React
- **Stylelint 16+** - Линтинг SCSS

### Интеграции и сервисы
- **Last.fm** - интеграция для виджета Now Playing (настройки через админ-панель)
- **Google Sheets** - для управления данными (service account)
- **Supabase** - для аутентификации, базы данных и Storage
- **Notion** - интеграция для контента (блог, новости, книги)
- **reCAPTCHA** - защита гостевой книги от спама
- **Rate limiting** - для защиты API (утилиты в `@/shared/utils/rateLimiter`)
- **Vercel Analytics и Speed Insights** - аналитика производительности
- **Яндекс.Метрика** - аналитика (опционально, через переменную окружения)
- **WAQI** - качество воздуха (Ереван)
- **Strava** - активность и статистика

### UI библиотеки
- **Mantine** - используется для админ-панели (компоненты, формы, темы)
- Основной сайт использует только SCSS Modules без UI библиотек

## Полезные ссылки

- [Next.js документация](https://nextjs.org/docs)
- [React документация](https://react.dev)
- [TypeScript документация](https://www.typescriptlang.org/docs)
- [SCSS документация](https://sass-lang.com/documentation)
- [Mantine документация](https://mantine.dev) (для админ-панели)
- [Vitest документация](https://vitest.dev)
- [Supabase документация](https://supabase.com/docs)
