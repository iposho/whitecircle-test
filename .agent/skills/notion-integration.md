---
name: notion-integration
description: Интеграция с Notion в kuzyak.in — блог, книги, новости, хелперы для работы с API
---

# Skill: Notion Integration

Навык для работы с Notion API в проекте: блог, книги, новости, статистика.

## 1. Архитектура интеграции

```
src/
├── shared/lib/
│   ├── posts.ts                    # Блог: получение постов из Notion
│   └── notion/
│       └── helpers.ts              # Хелперы для извлечения свойств
├── features/
│   ├── stats/lib/api/notion.ts     # Статистика книг из Notion
│   ├── news/lib/getNews.ts         # Новости из Notion
│   └── books/lib/getBooks.ts       # Библиотека книг
└── shared/utils/
    └── integrations.ts             # Получение конфига Notion
```

## 2. Конфигурация

### Переменные окружения

```env
NOTION_API_KEY=secret_...          # API ключ интеграции Notion
NOTION_BLOG_DATABASE_ID=...        # ID базы блога
NOTION_READING_DATABASE_ID=...     # ID базы книг
NOTION_NEWS_DATABASE_ID=...        # ID базы новостей
```

### Получение конфига

```typescript
import { getNotionConfig } from '@/shared/utils/integrations';

const config = await getNotionConfig();
// config.apiKey — API ключ
// config.databaseId — ID базы чтения (Supabase/env fallback)
// config.blogDatabaseId — ID базы блога
// config.newsDatabaseId — ID базы новостей
```

## 3. Notion Client

### Создание клиента

```typescript
import { Client } from '@notionhq/client';

const notion = new Client({
  auth: config.apiKey,
  notionVersion: '2022-06-28', // Всегда используй эту версию
});
```

### Запросы к базе данных

```typescript
// Запрос с пагинацией
let hasMore = true;
let startCursor: string | undefined;
const results: PageObjectResponse[] = [];

while (hasMore) {
  const response = await notion.request({
    path: `databases/${databaseId}/query`,
    method: 'post',
    body: {
      sorts: [{
        timestamp: 'created_time',
        direction: 'descending',
      }],
      page_size: 100,
      start_cursor: startCursor,
    },
  }) as { results: PageObjectResponse[]; has_more: boolean; next_cursor: string | null };

  results.push(...response.results);
  hasMore = response.has_more;
  startCursor = response.next_cursor ?? undefined;
}
```

## 4. Хелперы для извлечения свойств

Используй хелперы из `src/shared/lib/notion/helpers.ts`:

```typescript
import {
  extractTitle,
  extractRichText,
  extractSelectName,
  extractNumber,
  extractDate,
  extractMultiSelect,
  extractImage,
} from '@/shared/lib/notion/helpers';

const properties = page.properties;

// Заголовок (тип title)
const title = extractTitle(properties);

// Текст (тип rich_text)
const author = extractRichText(properties, ['author', 'автор']);

// Выбор (тип select)
const status = extractSelectName(properties, ['status', 'статус']);

// Число (тип number)
const progress = extractNumber(properties, ['progress', 'прогресс']);

// Дата (тип date)
const publishedAt = extractDate(properties, ['date', 'дата']);

// Множественный выбор (тип multi_select)
const tags = extractMultiSelect(properties, ['tags', 'теги']);

// Изображение (обложка страницы или файл)
const cover = extractImage(page);
```

### Как работают хелперы

1. **`candidates`** — массив возможных имён свойства (поддержка RU/EN)
2. Поиск **по имени** и **типу** свойства одновременно
3. **Fallback**: если по имени не нашлось, ищет первое свойство нужного типа

## 5. Конвертация блоков в HTML

Для контента страниц используй `notionBlocksToHtml`:

```typescript
// Из src/shared/lib/posts.ts
async function notionBlocksToHtml(notion: Client, blockId: string): Promise<{ html: string; text: string }> {
  // Рекурсивный обход блоков с пагинацией
  // Поддержка: paragraph, heading_*, list_item, quote, callout, code, image, divider
  // Возвращает: { html: string, text: string } — HTML и plain text для reading time
}
```

### Пользовательские классы

В Notion можно добавить класс через синтаксис `{className}` в конце параграфа:

```
Это текст с кастомным классом {highlight}
```

Результат:
```html
<p class="highlight">Это текст с кастомным классом</p>
```

## 6. Примеры использования

### Получение постов блога

```typescript
import { getAllPosts, getPostBySlug, getAllTags, getPostsByTag } from '@/shared/lib/posts';

// Все посты (отфильтрованы по статусу Published)
const posts = await getAllPosts();

// Пост по slug
const post = await getPostBySlug('my-post-slug');

// Все теги с количеством постов
const tags = await getAllTags();

// Посты по тегу
const techPosts = await getPostsByTag('tech');
```

### Получение статистики книг

```typescript
import { getNotionStats } from '@/features/stats/lib/api/notion';

const stats = await getNotionStats();
// stats.current — книги, которые сейчас читаю
// stats.stats — карточки статистики
// stats.recent — недавно прочитанные
// stats.booksReadThisYear — книг прочитано в этом году
```

### Получение новостей

```typescript
import { getNews } from '@/features/news/lib/getNews';

const news = await getNews();
// Отсортированы по дате, отфильтрованы по статусу Published
```

## 7. Структура данных Notion

### Блог (`NOTION_BLOG_DATABASE_ID`)

| Свойство | Тип | Обязательно | Примечание |
|----------|-----|-------------|------------|
| Name/title | title | ✅ | Заголовок поста |
| Slug | rich_text | ✅ | URL-slug |
| Status | select/status | ❌ | Published/Draft |
| Date | date | ❌ | Дата публикации |
| Tags | multi_select | ❌ | Теги |
| Author | rich_text | ❌ | Автор |
| Description | rich_text | ❌ | Краткое описание |
| Cover | files / page cover | ❌ | Обложка |
| Draft | checkbox | ❌ | Флаг черновика |

### Книги (`NOTION_READING_DATABASE_ID`)

| Свойство | Тип | Примечание |
|----------|-----|------------|
| Name | title | Название книги |
| Author | rich_text | Автор |
| Read Status | status/select | Читаю/Прочитано |
| Progress | number | Прогресс (0-1 или 0-100) |
| Total Pages | number | Страниц |
| Rating | number | Оценка 1-5 |
| Finished | date | Дата прочтения |
| Cover | files | Обложка |

### Новости (`NOTION_NEWS_DATABASE_ID`)

| Свойство | Тип | Примечание |
|----------|-----|------------|
| Name | title | Заголовок |
| Status | status/select | Published |
| Date | date | Дата публикации |

## 8. Чеклист интеграции

- [ ] База расшарена с интеграцией Notion
- [ ] ID базы добавлен в env или Supabase settings
- [ ] Используется `getNotionConfig()` для получения API ключа
- [ ] Клиент создаётся с `notionVersion: '2022-06-28'`
- [ ] Реализована пагинация (`has_more`, `next_cursor`)
- [ ] Хелперы используют массив `candidates` для RU/EN имён
- [ ] Ошибки логируются через `logger.error`
- [ ] Контент санитизируется (`escapeHtml`)

## 9. Обработка ошибок

```typescript
try {
  const response = await notion.databases.query({ database_id: databaseId });
  // ...
} catch (err: unknown) {
  const error = err as { status?: number; code?: string };

  if (error.status === 404) {
    logger.error('Notion: Database not found. Check if shared with integration.', { databaseId });
  } else if (error.status === 401) {
    logger.error('Notion: Auth error. Check NOTION_API_KEY.');
  } else {
    logger.error('Notion fetch error', { error });
  }
  return [];
}
```

## 10. Добавление новой Notion-интеграции

1. Создай новую базу данных в Notion
2. Расшарь её с интеграцией (Settings → Connections)
3. Добавь ID базы в env или Supabase settings
4. Создай функцию получения данных в `features/имя-фичи/lib/`:

```typescript
import { Client } from '@notionhq/client';
import { extractTitle, extractRichText } from '@/shared/lib/notion/helpers';
import { getNotionConfig } from '@/shared/utils/integrations';
import { logger } from '@/shared/utils/logger';

export async function getMyData(): Promise<MyData[]> {
  const config = await getNotionConfig();
  const databaseId = process.env.NOTION_MY_DATABASE_ID;

  if (!config || !databaseId) {
    logger.warn('Notion config missing for MyData');
    return [];
  }

  try {
    const notion = new Client({
      auth: config.apiKey,
      notionVersion: '2022-06-28',
    });

    const response = await notion.request({
      path: `databases/${databaseId}/query`,
      method: 'post',
      body: { page_size: 100 },
    }) as { results: PageObjectResponse[] };

    return response.results.map(page => ({
      title: extractTitle(page.properties),
      // ... другие поля
    }));
  } catch (error) {
    logger.error('Error fetching MyData from Notion', { error });
    return [];
  }
}
```
