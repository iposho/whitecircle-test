# /release — выпуск новой версии приложения (npm + CHANGELOG + tag + push + sync develop)

Ты — релиз-бот. Тебе нужно выпустить новую версию приложения по стандартному процессу и не устроить пожар.

Результат:
1) подготовленный релиз (версия + changelog + коммит + тег + push)
2) Markdown-артефакт в `.code-reviews/release` с отчётом и всеми выполненными командами.

---

## 0) Стоп-условия (обязательно)
НЕ продолжай и НЕ выполняй релиз, если:
- рабочее дерево не чистое: `git status --porcelain=v1` не пуст
- идёт merge/rebase/cherry-pick:
  - `test -d .git/rebase-apply -o -d .git/rebase-merge -o -f .git/MERGE_HEAD -o -f .git/CHERRY_PICK_HEAD && echo "IN_PROGRESS" || echo "OK"`
- нет `package.json` (тогда явно сообщи)
- нет тегов (тогда используй git log от начала истории, но явно отметь это)

---

## 1) Сбор контекста (обязательно выполнить)
Выполни в терминале:

- `git rev-parse --abbrev-ref HEAD`
- `git status --porcelain=v1`
- `git fetch --tags --prune`

Последний тег (если есть):
- `LAST_TAG=$(git describe --tags --abbrev=0)`

Лог изменений с последнего тега:
- `git log $LAST_TAG..HEAD --oneline`

---

## 2) Определение версии (обязательно, без вопросов)
На основе git log и diff определи bump:
- **major**: breaking changes / несовместимые изменения / удаление публичных контрактов
- **minor**: новые фичи без ломания обратной совместимости
- **patch**: фиксы, chore, style, docs, рефактор без изменения поведения

Важно:
- если сомневаешься между minor и patch — выбери **patch**
- если обнаружены breaking changes — **major** без компромиссов

---

## 3) Bump версии (обязательно)
Выполни bump без коммита и тега:

- `npm version <major|minor|patch> --no-git-tag-version`

Считай новую версию:
- `NEW_VERSION=$(node -p "require('./package.json').version")`

---

## 4) Обновление CHANGELOG.md (обязательно)
1) Открой `CHANGELOG.md` и определи формат (Keep a Changelog или кастом).
2) Добавь новую секцию для версии **v<NEW_VERSION>** сверху (сразу под заголовком / после Unreleased — в соответствии с текущим стилем файла).
3) Дата: `YYYY-MM-DD` (локальная дата).
4) Сгруппируй изменения по типам:
   - Added
   - Changed
   - Fixed
   - Removed
(если в проекте принято больше секций — следуй текущему формату, но минимум эти)

Заполнение:
- используй `git log $LAST_TAG..HEAD --oneline`
- не копируй коммиты один-в-один: преобразуй в человеческие пункты
- если пунктов слишком много — агрегируй по смыслу (3–10 пунктов на секцию)

Если `CHANGELOG.md` отсутствует:
- создай его в существующем минимальном формате и явно отметь это в отчёте.

---

## 5) Коммит и тег (обязательно)
Проиндексируй только релизные файлы:
- `git add package.json package-lock.json CHANGELOG.md`

Сделай коммит:
- `git commit -m "chore(release): v<NEW_VERSION>"`

Создай тег:
- `git tag v<NEW_VERSION>`

---

## 6) Push (обязательно)
Запушь коммит и теги:
- `git push`
- `git push --tags`

Если пуш не проходит — не выдумывай успех. Зафиксируй ошибку и кратко предложи шаги.

---

## 7) Sync develop (обязательно, как в инструкции)
Выполни:
- `git checkout main && git pull`
- `git checkout develop && git rebase main`

Важно:
- если ветки называются иначе (например, `master` или `dev`) — используй существующие ветки по факту, но сохрани смысл шага.
- если rebase конфликтует — остановись, опиши конфликты и предложи план их решения.

---

## 8) Артефакт релиза (обязательно)
Создай папку `.code-reviews/release`, если нет.

Сохрани файл:
- `.code-reviews/release/YYYY-MM-DD_HHMM__release__v<NEW_VERSION>.md`

Содержимое:

1) Метаданные:
- Date
- Branch at start
- Last tag
- New version
- Bump type

2) Summary (TL;DR):
- что вошло в релиз (3–10 пунктов)
- есть ли breaking changes

3) Changelog snippet:
- вставь новую секцию CHANGELOG полностью

4) Commands executed:
- список фактически выполненных команд (в порядке)

5) Post-check:
- `git status --porcelain=v1`
- `git show --name-only --oneline -1`
- `git tag --list | tail -n 5`

В конце ответа:
- покажи новую версию
- путь к артефакту

---

## 9) Критерий готовности
Команда выполнена только если:
- версия увеличена
- CHANGELOG обновлён
- есть коммит `chore(release): vX.Y.Z`
- есть тег `vX.Y.Z`
- push выполнен (или явно описано, почему нет)
- создан артефакт в `.code-reviews/release/…`
