---
name: scss-styling
description: Стилизация компонентов в kuzyak.in — SCSS Modules, переменные, миксины, адаптивный дизайн
---

# Skill: SCSS-стилизация

Навык для работы со стилями в проекте: SCSS Modules, дизайн-система, адаптивность.

## 1. Правила стилизации

| Область | Технология | Запрещено |
|---------|------------|-----------|
| Публичный сайт | SCSS Modules с `@use` | TailwindCSS |
| Админка `/admin` | Mantine UI + SCSS Modules | TailwindCSS |
| Глобальные стили | `globals.scss` | Inline styles |

> ⚠️ **TailwindCSS запрещён** — используй только SCSS Modules.

## 2. Структура файлов стилей

```
src/shared/styles/
├── globals.scss      # Глобальные стили, reset, шрифты
├── variables.scss    # Дизайн-токены: цвета, отступы, размеры
└── mixins.scss       # Переиспользуемые миксины и медиа-запросы
```

### Подключение в компоненте

```scss
// ComponentName.module.scss
@use '@/shared/styles/variables' as *;
@use '@/shared/styles/mixins' as *;

.component {
  padding: $spacing-4;
  color: $color-text-primary;
  
  @include desktop {
    padding: $spacing-6;
  }
}
```

## 3. Дизайн-токены (variables.scss)

### Типографика

| Переменная | Значение | Пример |
|------------|----------|--------|
| `$font-family-base` | 'Fira Sans', ... | Основной текст |
| `$font-family-mono` | 'SF Mono', ... | Код |
| `$font-size-sm` | 0.875rem (14px) | Мелкий текст |
| `$font-size-base` | 1rem (16px) | Обычный текст |
| `$font-size-lg` | 1.125rem (18px) | Увеличенный |
| `$font-size-2xl` | 1.5rem (24px) | Заголовки |

### Отступы

| Переменная | Значение |
|------------|----------|
| `$spacing-1` | 0.25rem (4px) |
| `$spacing-2` | 0.5rem (8px) |
| `$spacing-4` | 1rem (16px) |
| `$spacing-6` | 1.5rem (24px) |
| `$spacing-8` | 2rem (32px) |
| `$spacing-12` | 3rem (48px) |

### Цвета

```scss
// Серые
$color-gray-100  // #f3f4f6 — фон
$color-gray-500  // #6b7280 — вторичный текст
$color-gray-900  // #111827 — основной текст

// Акценты
$color-blue-500  // #3b82f6
$color-green-500 // #10b981
$color-red-500   // #ef4444

// Семантические
$color-text-primary    // основной текст
$color-text-secondary  // вторичный
$color-bg-primary      // фон
$color-border          // границы
```

### Брейкпоинты

| Переменная | Значение |
|------------|----------|
| `$breakpoint-sm` | 640px |
| `$breakpoint-md` | 768px |
| `$breakpoint-lg` | 1024px |
| `$breakpoint-xl` | 1280px |

## 4. Миксины (mixins.scss)

### Flex-утилиты

```scss
@include flex-center;       // display: flex; align/justify: center
@include flex-between;      // space-between + align-items: center
@include flex-column;       // flex-direction: column
@include flex-wrap;         // flex-wrap: wrap
```

### Адаптивные медиа-запросы

```scss
@include mobile { ... }        // <= 767px
@include tablet { ... }        // 768px - 1023px
@include desktop { ... }       // >= 1024px
@include small-mobile { ... }  // <= 480px

@include hide-mobile;          // display: none на мобильных
@include hide-desktop;         // display: none на десктопе
@include show-mobile-only;     // показать только на мобильных
```

### Hover с поддержкой тач-устройств

```scss
.button {
  @include hover-effect {
    background: $color-blue-600;
  }
  
  @include mobile-active;  // :active эффект на тач-устройствах
}
```

### Другие полезные миксины

```scss
@include card;                    // карточка с тенью и паддингом
@include button-base;             // базовые стили кнопки
@include visually-hidden;         // скрытие для screen readers
@include focus-visible;           // outline для доступности
@include responsive-font(1.5rem, 2rem);  // мобильный/десктоп размер
@include fade-in(0.3s);           // анимация появления
```

## 5. Создание нового компонента

### 1. Создай файлы

```bash
mkdir -p src/features/my-feature/ui/MyComponent
touch src/features/my-feature/ui/MyComponent/MyComponent.tsx
touch src/features/my-feature/ui/MyComponent/MyComponent.module.scss
touch src/features/my-feature/ui/MyComponent/index.ts
```

### 2. Напиши стили

```scss
// MyComponent.module.scss
@use '@/shared/styles/variables' as *;
@use '@/shared/styles/mixins' as *;

.wrapper {
  @include flex-column;
  gap: $spacing-4;
  padding: $spacing-6;
  
  @include mobile {
    padding: $spacing-4;
  }
}

.title {
  font-size: $font-size-2xl;
  font-weight: $font-weight-bold;
  color: $color-text-primary;
  
  @include mobile {
    font-size: $font-size-xl;
  }
}

.button {
  @include button-base;
  padding: $spacing-3 $spacing-6;
  background: $color-blue-500;
  color: $color-white;
  
  @include hover-effect {
    background: $color-blue-600;
  }
  
  @include mobile-active;
}
```

### 3. Используй в компоненте

```tsx
// MyComponent.tsx
import styles from './MyComponent.module.scss';

export const MyComponent = () => {
  return (
    <div className={styles.wrapper}>
      <h2 className={styles.title}>Заголовок</h2>
      <button className={styles.button}>Кнопка</button>
    </div>
  );
};
```

## 6. Чеклист стилизации

- [ ] Используется `@use` вместо `@import`
- [ ] Переменные вместо хардкод-значений
- [ ] Миксины для повторяющихся паттернов
- [ ] Адаптивность через `@include mobile/desktop`
- [ ] `@include hover-effect` для hover-эффектов
- [ ] `@include focus-visible` для интерактивных элементов
- [ ] Нет inline-стилей
- [ ] Нет TailwindCSS классов

## 7. Частые ошибки Stylelint

| Ошибка | Решение |
|--------|---------|
| `no-descending-specificity` | Переупорядочить селекторы по специфичности |
| `no-duplicate-selectors` | Объединить одинаковые селекторы |
| `color-function-notation` | Использовать `rgb(0 0 0 / 50%)` вместо `rgba(0, 0, 0, 0.5)` |

```bash
# Автоисправление большинства проблем
npm run stylelint -- --fix
```
