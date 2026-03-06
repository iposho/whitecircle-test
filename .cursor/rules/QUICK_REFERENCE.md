# Быстрая справка для kuzyak.in

Краткая шпаргалка по основным командам и паттернам проекта.

## Команды

### Разработка
```bash
npm run dev          # Запуск dev сервера (порт 5000)
npm run build        # Сборка для продакшена
npm run start        # Запуск собранного приложения
```

### Проверка качества
```bash
npm run lint         # ESLint проверка
npm run lint:fix     # Автоисправление ESLint
npm run stylelint    # Проверка SCSS (обязательно перед коммитом!)
npm run test         # Запуск тестов
npm run test:watch   # Тесты в watch-режиме
npm run test:ui      # Vitest UI
```

### Перед коммитом (обязательно!)
```bash
npm run stylelint --fix
npm run lint
npm run test
```

## FSD Архитектура

### Правила импорта
- ✅ `app` → `features` → `entities` → `shared`
- ❌ `shared` НЕ может импортировать из `features`, `entities`, `app`, `widgets`
- ❌ `features` не должны импортировать друг друга
- ✅ Если тип нужен в `shared`, перемести его в `src/shared/types/`

## Supabase клиенты

### API Routes
```typescript
import { createSupabaseServerClient } from '@/shared/lib/supabaseServer';

const { supabase, response } = createSupabaseServerClient({ request });
// Всегда используй response для сохранения cookies
return successResponse(data, 200, response);
```

### Server Components
```typescript
import { createSupabaseServerComponentClient } from '@/shared/lib/supabaseServer';

const supabase = createSupabaseServerComponentClient();
```

### Public Routes (без авторизации)
```typescript
import { createSupabaseServerClientPublic } from '@/shared/lib/supabaseServer';

const supabase = createSupabaseServerClientPublic();
```

## API ответы

### Успешный ответ
```typescript
import { successResponse } from '@/shared/utils/apiResponse';

return successResponse(data, 200, response);
```

### Ошибка
```typescript
import { errorResponse, validationErrorResponse } from '@/shared/utils/apiResponse';

// Общая ошибка
return errorResponse(error, 500, 'Internal server error', context, response);

// Ошибка валидации
return validationErrorResponse('Invalid input');
```

### Админ-авторизация
```typescript
import { requireAdmin } from '@/shared/utils/adminAuth';
import { forbiddenResponse } from '@/shared/utils/apiResponse';

const adminUser = requireAdmin(user, authError);
if (!adminUser) {
  return forbiddenResponse(API_ERROR_MESSAGES.FORBIDDEN, response);
}
```

## Валидация

### Zod схемы
```typescript
import { z } from 'zod';
import { parseJson } from '@/shared/utils/validation';

const schema = z.object({
  field: z.string().min(1),
});

const body = await parseJson(request);
const validatedData = schema.parse(body);
```

## SCSS паттерны

### Импорт переменных
```scss
@use '@/shared/styles/variables.scss' as *;
@use '@/shared/styles/mixins.scss' as *;

.component {
  color: $text-primary;
  @include breakpoint-mobile {
    padding: $spacing-sm;
  }
}
```

### BEM нотация
```scss
.component {
  &__element {
    // Элемент
  }
  
  &--modifier {
    // Модификатор
  }
}
```

## Git

### Формат коммитов
```
type(scope): описание на русском
```

### Типы
- `feat` - новая функциональность
- `fix` - исправление ошибки
- `docs` - документация
- `refactor` - рефакторинг
- `test` - тесты
- `chore` - обновление зависимостей, конфигурации

### Примеры
```bash
git commit -m "feat(blog): add RSS feed generation"
git commit -m "fix(guestbook): correct reCAPTCHA validation"
git commit -m "docs(api): update endpoint documentation"
```

## Частые проблемы

### Stylelint: no-descending-specificity
**Проблема**: Селекторы должны идти в порядке возрастания специфичности.

**Решение**: Переставь селекторы:
```scss
// ❌ Неправильно
.component:hover { }
.component { }

// ✅ Правильно
.component { }
.component:hover { }
```

### FSD: shared импортирует из features
**Проблема**: `shared` не может импортировать из `features`.

**Решение**: Перемести тип в `src/shared/types/`:
```typescript
// ❌ Неправильно: shared/hooks/useStats.ts
import { StatsData } from '@/features/stats/types';

// ✅ Правильно: shared/types/stats.ts
export type StatsData = { ... };

// shared/hooks/useStats.ts
import { StatsData } from '@/shared/types/stats';
```

### API: потеря cookies
**Проблема**: Cookies не сохраняются после ответа API.

**Решение**: Всегда передавай `response` в `successResponse`:
```typescript
// ❌ Неправильно
return successResponse(data);

// ✅ Правильно
const { supabase, response } = createSupabaseServerClient({ request });
return successResponse(data, 200, response);
```
