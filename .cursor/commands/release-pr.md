---
description: Создание Pull Request из develop в main для релиза новой версии
---

# /release-pr — создание Pull Request для релиза

Команда для подготовки Pull Request из ветки `develop` в `main` для релиза новой версии проекта.

## Стоп-условия (обязательно проверить)

**НЕ продолжай**, если:
- Рабочее дерево не чистое (есть незакоммиченные изменения, кроме самого файла `.cursor/commands/release-pr.md`)
- Текущая ветка не `develop`
- Нет последнего тега (версии) в репозитории
- Нет изменений между последним тегом и HEAD в ветке `develop`
- В CHANGELOG.md секция `[Unreleased]` пуста (нет изменений для релиза)

## Процесс

### 1. Проверка состояния

```bash
# Проверка текущей ветки
git branch --show-current  # должна быть 'develop'

# Проверка рабочего дерева
git status  # должно быть чисто (или только изменения в .cursor/commands/release-pr.md)

# Проверка последнего тега
git describe --tags --abbrev=0  # должен вернуть версию (например, v6.5.0)

# Проверка изменений с последнего тега
git log $(git describe --tags --abbrev=0)..HEAD --oneline  # должны быть коммиты
```

### 2. Анализ изменений

Проанализируй изменения с последнего тега:

```bash
# Получить список коммитов
git log $(git describe --tags --abbrev=0)..HEAD --oneline

# Получить детальную информацию о коммитах
git log $(git describe --tags --abbrev=0)..HEAD --format="%h - %s (%an, %ar)"
```

### 3. Определение версии

На основе анализа коммитов определи тип версии:
- **MAJOR** (X.0.0) — несовместимые изменения API, breaking changes
- **MINOR** (x.Y.0) — новая функциональность (обратно совместимая)
- **PATCH** (x.y.Z) — исправления багов, стили, документация, chores

### 4. Подготовка CHANGELOG

1. Прочитай `CHANGELOG.md` и найди секцию `[Unreleased]`
2. Если секция пуста, сообщи пользователю, что нет изменений для релиза
3. Если есть изменения:
   - Перенеси содержимое из `[Unreleased]` в новую секцию версии
   - Формат: `## [X.Y.Z] - YYYY-MM-DD` (дата в формате ISO)
   - Группируй изменения по типам: `Added`, `Changed`, `Fixed`, `Removed`, `Security`
   - Используй понятные описания на русском языке
   - Оставь пустую секцию `[Unreleased]` после заголовка

### 5. Обновление версии в package.json

```bash
# Обновить версию БЕЗ создания коммита и тега
npm version <major|minor|patch> --no-git-tag-version
```

### 6. Создание коммита релиза

```bash
# Добавить изменённые файлы
git add package.json package-lock.json CHANGELOG.md

# Создать коммит (замени <version> на актуальную версию, например 6.6.0)
git commit -m "chore(release): v<version>"
```

### 7. Создание тега

```bash
# Создать тег (замени <version> на актуальную версию)
git tag v<version>
```

### 8. Подготовка описания PR

Создай описание Pull Request на основе:

1. **Заголовок PR**: `chore(release): v<version>`
2. **Описание PR** должно включать:
   - Краткое описание изменений
   - Ссылку на секцию CHANGELOG для этой версии
   - Список основных изменений (можно взять из CHANGELOG)
   - Инструкции для проверки (если необходимо)

**Формат описания PR:**

```markdown
## Релиз v<version>

Этот PR содержит изменения для релиза версии <version>.

### Основные изменения

[Вставь основные изменения из CHANGELOG.md для этой версии]

### CHANGELOG

Полный список изменений доступен в [CHANGELOG.md](CHANGELOG.md#<version>---<date>).

### Проверка

- [ ] Версия обновлена в `package.json`
- [ ] CHANGELOG.md обновлён с новой версией
- [ ] Создан тег `v<version>`
- [ ] Все тесты проходят
```

### 9. Создание PR через GitHub CLI

```bash
# Отправить изменения в develop
git push origin develop

# Отправить теги
git push origin --tags

# Создать PR (замени <version> на актуальную версию)
gh pr create \
  --base main \
  --head develop \
  --title "chore(release): v<version>" \
  --body-file <путь_к_файлу_с_описанием_pr>
```

### 10. Альтернатива: создание PR через веб-интерфейс

Если GitHub CLI недоступен:

1. Отправь изменения: `git push origin develop && git push origin --tags`
2. Перейди на GitHub и создай PR вручную:
   - Base: `main`
   - Compare: `develop`
   - Заголовок: `chore(release): v<version>`
   - Описание: скопируй из подготовленного описания

### 11. Сохранение артефакта

Сохрани описание PR в файл `.agent/release-pr-v<version>.md` для истории:

```bash
# Создать директорию, если не существует
mkdir -p .agent

# Сохранить описание PR
cat > .agent/release-pr-v<version>.md << 'EOF'
[Вставь описание PR]
EOF
```

## Важные замечания

1. **Ветки**: PR создаётся из `develop` в `main`
2. **CHANGELOG**: Всегда на русском языке, формат следует [Keep a Changelog](https://keepachangelog.com/ru/1.0.0/)
3. **Версионирование**: Следует [Semantic Versioning](https://semver.org/lang/ru/)
4. **Коммиты**: Используй формат Conventional Commits на русском языке
5. **Теги**: Формат тегов — `v<version>` (например, `v6.6.0`)
6. **Дата релиза**: Используй формат `YYYY-MM-DD` (например, `2026-01-23`)

## Примеры

### Пример определения версии

- Если есть коммиты с `feat:` → MINOR версия
- Если есть коммиты с `fix:` → PATCH версия
- Если есть breaking changes → MAJOR версия
- Если только `chore:`, `style:`, `docs:` → PATCH версия

### Пример секции CHANGELOG

```markdown
## [6.6.0] - 2026-01-24

### Added
- Новая функциональность X
- Улучшение Y

### Changed
- Изменение Z

### Fixed
- Исправление бага A
```

## Следующие шаги после создания PR

1. Дождаться review (если требуется)
2. После мерджа PR в `main`:
   - Обновить `develop`: `git checkout develop && git pull origin main`
   - Или выполнить rebase: `git rebase main`
3. Проверить, что тег создан корректно
4. Проверить, что версия отображается правильно на сайте
