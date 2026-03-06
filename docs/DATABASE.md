# Database (Supabase)

## Schema

The app uses two tables, created by `supabase/migrations/init.sql`.

### `chat`

| Column      | Type      | Description                    |
|------------|-----------|--------------------------------|
| `id`       | uuid (PK) | Chat ID (e.g. from client UUID) |
| `title`    | text      | Short title (e.g. from first message) |
| `created_at` | timestamptz | Creation time (default: now()) |

### `message`

| Column      | Type      | Description                    |
|------------|-----------|--------------------------------|
| `id`       | uuid (PK) | Message ID                    |
| `chat_id`  | uuid (FK → chat.id, on delete cascade) | Parent chat |
| `role`     | text      | One of: `user`, `assistant`, `system`, `data` |
| `content`  | text      | Plain text body               |
| `created_at` | timestamptz | Creation time (default: now()) |

### Index

- `message_chat_id_created_at_idx` on `(chat_id, created_at)` for loading messages by chat in order.

### RLS (Row Level Security)

RLS is enabled on both tables. Default policies in the migration allow full access for `anon` (`using (true) with check (true)`). For production with authentication, replace these with policies scoped by user/session.

## Usage in the app

- **Create chat:** On first user message, `POST /api/chat` inserts a row into `chat` with `id = chatId` and `title = 'New chat'`. A background job updates `title` using a short LLM-generated title.
- **Create messages:** User message is inserted before streaming; assistant message is inserted in the stream `onFinish` callback.
- **Read chats:** Sidebar fetches `chat` ordered by `created_at desc`.
- **Read messages:** `/chat/[id]` (and API if needed) fetches `message` where `chat_id = id`, ordered by `created_at asc`.

## Environment

- `NEXT_PUBLIC_SUPABASE_URL` — project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — anonymous (public) key. For server-only secrets (e.g. service role), use a separate env var without `NEXT_PUBLIC_`.

See [SUPABASE_AND_REACT_REVIEW.md](SUPABASE_AND_REACT_REVIEW.md) for patterns, pitfalls, and recommendations.
