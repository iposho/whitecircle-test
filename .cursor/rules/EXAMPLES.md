# Примеры кода для kuzyak.in

Этот файл содержит готовые примеры кода для быстрого использования при разработке.

## React компонент (Server Component)

```typescript
import { Metadata } from 'next';
import styles from './PageName.module.scss';

export const metadata: Metadata = {
  title: 'Page Title',
  description: 'Page Description',
};

export default function PageName() {
  return (
    <div className={styles.container}>
      <h1>Content</h1>
    </div>
  );
}
```

## React компонент (Client Component)

```typescript
'use client';

import { useState } from 'react';
import styles from './ComponentName.module.scss';

interface ComponentNameProps {
  title: string;
  onAction?: () => void;
}

export const ComponentName = ({ title, onAction }: ComponentNameProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={styles.component}>
      <h2>{title}</h2>
      {/* Content */}
    </div>
  );
};
```

## API Route с валидацией и Supabase

```typescript
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/shared/lib/supabaseServer';
import { 
  successResponse, 
  errorResponse, 
  validationErrorResponse 
} from '@/shared/utils/apiResponse';
import { logger } from '@/shared/utils/logger';
import { parseJson } from '@/shared/utils/validation';

const schema = z.object({
  field: z.string().min(1),
  email: z.string().email(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await parseJson(request);
    const validatedData = schema.parse(body);

    const { supabase, response } = createSupabaseServerClient({ request });
    
    // Логика обработки
    const { data, error } = await supabase
      .from('table')
      .insert(validatedData)
      .select()
      .single();

    if (error) {
      return errorResponse(error, 500, 'Database error', {
        endpoint: '/api/endpoint',
        method: 'POST',
      }, response);
    }

    return successResponse(data, 200, response);
  } catch (error) {
    logger.error('Error in POST /api/endpoint', { error });
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse('Invalid input');
    }

    return errorResponse(error, 500, 'Internal server error');
  }
}
```

## API Route с админ-авторизацией

```typescript
import { NextRequest } from 'next/server';
import { createSupabaseServerClient } from '@/shared/lib/supabaseServer';
import { requireAdmin } from '@/shared/utils/adminAuth';
import { 
  successResponse, 
  errorResponse, 
  forbiddenResponse,
  API_ERROR_MESSAGES 
} from '@/shared/utils/apiResponse';

export async function DELETE(request: NextRequest) {
  try {
    const { supabase, response } = createSupabaseServerClient({ request });
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    const adminUser = requireAdmin(user, authError);
    
    if (!adminUser) {
      return forbiddenResponse(API_ERROR_MESSAGES.FORBIDDEN, response);
    }

    // Логика удаления
    const { error } = await supabase
      .from('table')
      .delete()
      .eq('id', id);

    if (error) {
      return errorResponse(error, 500, 'Delete failed', {}, response);
    }

    return successResponse({ success: true }, 200, response);
  } catch (error) {
    return errorResponse(error, 500, 'Internal server error');
  }
}
```

## API Route (публичный, без авторизации)

```typescript
import { NextRequest } from 'next/server';
import { createSupabaseServerClientPublic } from '@/shared/lib/supabaseServer';
import { successResponse, errorResponse } from '@/shared/utils/apiResponse';

export async function GET(_request: NextRequest) {
  try {
    const supabase = createSupabaseServerClientPublic();
    
    const { data, error } = await supabase
      .from('public_table')
      .select('*')
      .eq('is_active', true);

    if (error) {
      return errorResponse(error, 500, 'Database error');
    }

    // Кэширование ответа
    const jsonResponse = successResponse(data);
    jsonResponse.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return jsonResponse;
  } catch (error) {
    return errorResponse(error, 500, 'Internal server error');
  }
}
```

## SCSS Module с переменными

```scss
@use '@/shared/styles/variables.scss' as *;
@use '@/shared/styles/mixins.scss' as *;

.component {
  color: $text-primary;
  font-size: $font-size-base;
  padding: $spacing-md;

  @include breakpoint-mobile {
    padding: $spacing-sm;
    font-size: $font-size-small;
  }

  &__element {
    margin-top: $spacing-sm;
    color: $text-secondary;
  }

  &--modifier {
    background-color: $bg-secondary;
  }
}
```

## Кастомный хук

```typescript
import { useState, useEffect } from 'react';

interface UseCustomHookReturn {
  data: DataType | null;
  isLoading: boolean;
  error: Error | null;
}

export const useCustomHook = (): UseCustomHookReturn => {
  const [data, setData] = useState<DataType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/endpoint');
        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, isLoading, error };
};
```

## Server Action

```typescript
'use server';

import { createSupabaseServerComponentClient } from '@/shared/lib/supabaseServer';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { logger } from '@/shared/utils/logger';

const schema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
});

export async function updateAction(formData: FormData) {
  try {
    const validated = schema.parse({
      id: formData.get('id'),
      name: formData.get('name'),
    });

    const supabase = createSupabaseServerComponentClient();
    
    const { error } = await supabase
      .from('table')
      .update({ name: validated.name })
      .eq('id', validated.id);

    if (error) {
      logger.error('Error in updateAction', { error });
      return { success: false, error: 'Failed to update' };
    }

    revalidatePath('/path');
    return { success: true };
  } catch (error) {
    logger.error('Error in updateAction', { error });
    
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input' };
    }
    
    return { success: false, error: 'Failed to update' };
  }
}
```

## Тест компонента

```typescript
import { render, screen } from '@testing-library/react';
import { ComponentName } from './ComponentName';

describe('ComponentName', () => {
  it('renders correctly', () => {
    render(<ComponentName title="Test" />);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });

  it('handles user interaction', async () => {
    render(<ComponentName title="Test" onAction={jest.fn()} />);
    const button = screen.getByRole('button');
    await userEvent.click(button);
    // Проверка результата
  });
});
```

## Использование Supabase в Server Component

```typescript
import { createSupabaseServerComponentClient } from '@/shared/lib/supabaseServer';
import { logger } from '@/shared/utils/logger';

export default async function Page() {
  const supabase = createSupabaseServerComponentClient();
  
  const { data, error } = await supabase
    .from('table')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    logger.error('Error fetching data', { error });
    return <div>Ошибка загрузки данных</div>;
  }

  return (
    <div>
      {data?.map((item) => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  );
}
```

## Форма с react-hook-form и валидацией

```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import styles from './Form.module.scss';

const schema = z.object({
  email: z.string().email('Некорректный email'),
  message: z.string().min(10, 'Минимум 10 символов'),
});

type FormData = z.infer<typeof schema>;

export const ContactForm = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error('Ошибка отправки');
      }
      
      // Обработка успеха
    } catch (error) {
      // Обработка ошибки
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
      <input
        {...register('email')}
        type="email"
        placeholder="Email"
      />
      {errors.email && <span>{errors.email.message}</span>}

      <textarea
        {...register('message')}
        placeholder="Сообщение"
      />
      {errors.message && <span>{errors.message.message}</span>}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Отправка...' : 'Отправить'}
      </button>
    </form>
  );
};
```

## Использование иконок (lucide-react)

```typescript
import { Mail, Phone, Github } from 'lucide-react';
import styles from './Icons.module.scss';

export const IconExample = () => {
  return (
    <div className={styles.icons}>
      <Mail size={24} className={styles.icon} />
      <Phone size={24} className={styles.icon} />
      <Github size={24} className={styles.icon} />
    </div>
  );
};
```

## Использование next/image

```typescript
import Image from 'next/image';
import styles from './Image.module.scss';

export const ImageExample = () => {
  return (
    <Image
      src="/image.jpg"
      alt="Описание изображения"
      width={800}
      height={600}
      className={styles.image}
      priority // Для изображений выше сгиба
    />
  );
};
```

## Шаблон для быстрого создания компонента

```typescript
// ComponentName.tsx
'use client'; // или убрать для Server Component

import styles from './ComponentName.module.scss';

interface ComponentNameProps {
  title: string;
  onAction?: () => void;
}

export const ComponentName = ({ title, onAction }: ComponentNameProps) => {
  return (
    <div className={styles.component}>
      <h2 className={styles.title}>{title}</h2>
      {onAction && (
        <button onClick={onAction} className={styles.button}>
          Действие
        </button>
      )}
    </div>
  );
};
```

```scss
// ComponentName.module.scss
@use '@/shared/styles/variables.scss' as *;
@use '@/shared/styles/mixins.scss' as *;

.component {
  padding: $spacing-md;
  
  @include breakpoint-mobile {
    padding: $spacing-sm;
  }
}

.title {
  font-size: $font-size-large;
  color: $text-primary;
}

.button {
  margin-top: $spacing-sm;
}
```

```typescript
// index.ts
export { ComponentName } from './ComponentName';
```
