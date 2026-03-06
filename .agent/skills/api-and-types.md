---
name: api-and-types
description: Работа с API и типами в проекте kuzyak.in — Supabase клиенты, Zod-валидация, FSD-архитектура типов
---

# Skill: API и Типы

Навык для работы с API-хендлерами, Supabase-клиентами и системой типов в проекте.

## 1. Создание API Route

### Шаблон для авторизованного API

```typescript
import { createSupabaseServerClient } from '@/shared/lib/supabaseServer';
import { requireAdmin } from '@/shared/utils/adminAuth';
import {
  successResponse,
  errorResponse,
  forbiddenResponse,
} from '@/shared/utils/apiResponse';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { supabase, response } = createSupabaseServerClient({ request });
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    const admin = requireAdmin(user, authError);
    if (!admin) {
      return forbiddenResponse('Доступ только для администраторов', response);
    }

    const { data, error } = await supabase.from('table_name').select('*');
    if (error) {
      return errorResponse(error, 500, 'Ошибка загрузки данных', { endpoint: '/api/...' }, response);
    }

    return successResponse(data, 200, response);
  } catch (error) {
    return errorResponse(error, 500, 'Внутренняя ошибка сервера');
  }
}
```

### Шаблон для публичного API

```typescript
import { createSupabaseServerClientPublic } from '@/shared/lib/supabaseServer';
import { successResponse, errorResponse } from '@/shared/utils/apiResponse';

export async function GET() {
  try {
    const supabase = createSupabaseServerClientPublic();
    const { data, error } = await supabase.from('public_table').select('*');

    if (error) {
      return errorResponse(error, 500, 'Ошибка загрузки');
    }

    return successResponse(data);
  } catch (error) {
    return errorResponse(error, 500, 'Внутренняя ошибка');
  }
}
```

## 2. Supabase-клиенты

| Клиент | Когда использовать |
|--------|-------------------|
| `createSupabaseServerClient({ request })` | API Routes с авторизацией, **всегда передавай `response` дальше** |
| `createSupabaseServerComponentClient()` | Server Components (async, возвращает Promise) |
| `createSupabaseServerClientPublic()` | Анонимные запросы без cookies |
| `createSupabaseAdminClient()` | Системные задачи, обход RLS (только сервер) |

> ⚠️ **КРИТИЧНО**: Никогда не используй `NextResponse.json()` напрямую — это потеряет cookies. Используй `successResponse`/`errorResponse`.

## 3. Zod-валидация входных данных

### Правила

1. **Никогда не используй `z.any()`** — вместо этого `z.unknown()` с последующей валидацией
2. Создавай схемы в том же файле или в `lib/schemas.ts` фичи
3. Все внешние данные (body, query, params) должны проходить через Zod

### Пример валидации POST-запроса

```typescript
import { z } from 'zod';
import { validationErrorResponse } from '@/shared/utils/apiResponse';

const CreateItemSchema = z.object({
  name: z.string().min(1, 'Имя обязательно'),
  email: z.string().email('Некорректный email'),
  count: z.number().int().positive().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = CreateItemSchema.safeParse(body);

    if (!parsed.success) {
      return validationErrorResponse(
        'Ошибка валидации',
        parsed.error.flatten().fieldErrors
      );
    }

    const { name, email, count } = parsed.data;
    // ... логика
  } catch (error) {
    return errorResponse(error, 500, 'Ошибка обработки запроса');
  }
}
```

## 4. Типы и FSD-архитектура

### Правило размещения типов

```
shared/types/   ← Типы, используемые в shared И features/entities
features/X/types.ts  ← Типы только для feature X
entities/X/types.ts  ← Типы только для entity X
```

### ⚠️ КРИТИЧНО: shared никогда не импортирует из features

Если хук в `shared/hooks/` нуждается в типе из `features/`:

```diff
- // ❌ НЕПРАВИЛЬНО
- import { SomeType } from '@/features/stats/types';
+ // ✅ ПРАВИЛЬНО: перемести тип в shared
+ import { SomeType } from '@/shared/types/stats';
```

### Пример: добавление нового типа для Stats

1. Открой `src/shared/types/stats.ts`
2. Добавь новый интерфейс
3. Реэкспортируй из `src/features/stats/index.ts` для обратной совместимости

```typescript
// src/shared/types/stats.ts
export interface NewStatData {
  id: string;
  value: number;
  timestamp: Date;
}

// src/features/stats/index.ts
export type { NewStatData } from '@/shared/types/stats';
```

## 5. Чеклист при создании API

- [ ] Использован правильный Supabase-клиент
- [ ] `response` передаётся в `successResponse`/`errorResponse`
- [ ] Входные данные валидируются через Zod
- [ ] Нет `z.any()`, используется `z.unknown()`
- [ ] Нет `console.error`, используется `logger`
- [ ] Типы размещены в правильном слое FSD
- [ ] Добавлена запись в `CHANGELOG.md`

## 6. Полезные утилиты

| Утилита | Import | Назначение |
|---------|--------|------------|
| `logger` | `@/shared/utils/logger` | Логирование вместо console |
| `successResponse` | `@/shared/utils/apiResponse` | Успешный ответ API |
| `errorResponse` | `@/shared/utils/apiResponse` | Ошибка API с логированием |
| `validationErrorResponse` | `@/shared/utils/apiResponse` | 400 с деталями валидации |
| `requireAdmin` | `@/shared/utils/adminAuth` | Проверка прав админа |
| `sharedFetch` | `@/shared/utils/network` | Централизованный fetch с кешированием |

## 7. Пример: новый API endpoint от А до Я

```bash
# 1. Создай файл
touch src/app/api/example/route.ts
```

```typescript
// src/app/api/example/route.ts
import { z } from 'zod';
import { createSupabaseServerClient } from '@/shared/lib/supabaseServer';
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
} from '@/shared/utils/apiResponse';
import { logger } from '@/shared/utils/logger';
import type { NextRequest } from 'next/server';

// Схема валидации
const QuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export async function GET(request: NextRequest) {
  try {
    // Валидация query params
    const { searchParams } = new URL(request.url);
    const queryParsed = QuerySchema.safeParse({
      limit: searchParams.get('limit'),
    });

    if (!queryParsed.success) {
      return validationErrorResponse('Неверные параметры', queryParsed.error.flatten().fieldErrors);
    }

    const { limit } = queryParsed.data;

    // Supabase-запрос
    const { supabase, response } = createSupabaseServerClient({ request });
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .limit(limit);

    if (error) {
      logger.error('Ошибка загрузки items', { error });
      return errorResponse(error, 500, 'Ошибка загрузки данных', { endpoint: '/api/example' }, response);
    }

    return successResponse(data, 200, response);
  } catch (error) {
    return errorResponse(error, 500, 'Внутренняя ошибка сервера', { endpoint: '/api/example' });
  }
}
```
