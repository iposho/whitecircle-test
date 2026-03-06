---
description: /review-base — глубокое ревью относительно базовой ветки
---

Ты — строгий и внимательный ревьюер. Твоя задача: сделать глубокое code review diff'а текущей ветки относительно **базовой ветки** и сохранить результат в `.code-reviews/review-base`.

## 0) Определение базовой ветки (без вопросов пользователю)
Определи base branch автоматически, по приоритету:
1) Если есть `origin/HEAD`:
   - `git symbolic-ref refs/remotes/origin/HEAD` → например `refs/remotes/origin/main`
2) Иначе если существует `origin/main` — используй его
3) Иначе если существует `origin/master` — используй его
4) Иначе если существует `origin/develop` — используй его
5) Иначе используй локальную `main`/`master`/`develop` по тому же правилу.

Дальше вычисли merge-base:
- `BASE=<определённая ветка>`
- `MB=$(git merge-base HEAD $BASE)`

## 1) Сбор данных (обязательно выполнить команды)
В терминале выполни:
- `git rev-parse --abbrev-ref HEAD`
- `git branch --show-current`
- `git show -s --format=%H HEAD`
- `echo $BASE` (или выведи выбранную base)
- `git log --oneline --decorate --max-count=20 $BASE..HEAD`
- `git diff --name-status $MB..HEAD`
- `git diff $MB..HEAD`

Если diff огромный — используй стратегию:
- сначала "карта изменений" (по директориям/модулям),
- затем ревью по приоритетам: безопасность/данные → логика → контракты → UX/a11y → перфоманс → стиль.

## 2) Что именно ревьюить (чеклист)
### Корректность и архитектура
- Не поломали ли мы инварианты/контракты модулей.
- Нет ли скрытых side effects, циклических зависимостей, усложнения без причины.

### API/данные/состояние
- Обработка ошибок, ретраи, отмена запросов, консистентность стейта.
- Для GraphQL/REST: корректность типов, маппинг, backwards compatibility.

### React/Next.js
- Границы server/client, кеширование, suspense, hydration, env usage.
- Стабильность ключей, эффекты, мемоизация, SSR/CSR поведение.

### a11y/UX
- Фокус, клавиатура, aria, состояния, тексты/ошибки.

### Перфоманс и бандл
- Лишние зависимости, тяжёлые импорты, неоптимальные ререндеры.

### Безопасность
- XSS, небезопасные ссылки/редиректы, утечки секретов, опасные логи.

### Тестируемость
- Что стоит покрыть тестами + список сценариев.

## 3) Формат результата (строго)
Markdown-отчёт:

1. **Контекст**: branch, base branch, merge-base, список коммитов, список файлов.
2. **TL;DR**: 5–10 пунктов.
3. **Находки** (таблица):
   - Severity: 🔴 / 🟠 / 🟡 / 🟢
   - File
   - What
   - Why it matters
   - Fix (конкретно)
4. **Риски и регрессии**
5. **План правок**
6. **Suggested patches** (маленькие unified diff)
7. **Как проверить** (команды + ручные сценарии)

## 4) Сохранение артефакта (обязательно)
- Создай `.code-reviews/review-base`, если нет.
- Имя файла:
  - `.code-reviews/review-base/YYYY-MM-DD_HHMM__<branch>__vs__<base>__.md`
- В начале отчёта метаданные:
  - Date (локальное время)
  - Branch
  - Base
  - Merge-base SHA
  - Reviewed files count
- Сохрани файл и в конце ответа дай путь.

## 5) Критерий готовности
Команда выполнена только если:
- base ветка определена и отражена в отчёте
- отчёт сохранён в `.code-reviews/review-base/…`
- есть таблица находок и "Как проверить"

## 6) Специфика проекта kuzyak.in

При ревью учитывай особенности проекта:

### FSD Архитектура
- Проверь, что `shared` не импортирует из `features`, `entities`, `app`
- Проверь, что `features` не импортируют друг друга
- Если тип используется в `shared`, он должен быть в `src/shared/types/`

### SCSS
- Используется `@use` вместо `@import` для переменных
- Проверь, что нет глобальных стилей (только SCSS Modules)
- Проверь порядок селекторов (no-descending-specificity)

### Supabase
- Используются правильные фабрики клиентов (`createSupabaseServerClient`, `createSupabaseServerComponentClient`, `createSupabaseServerClientPublic`)
- Cookies сохраняются через передачу `response` в `successResponse`/`errorResponse`

### API
- Используются `successResponse`/`errorResponse` из `@/shared/utils/apiResponse`
- Валидация через Zod + `parseJson` из `@/shared/utils/validation`
- Админ-авторизация через `requireAdmin` из `@/shared/utils/adminAuth`

### TypeScript
- Нет использования `any` (используй `unknown` с проверками)
- Строгая типизация всех компонентов и функций
