# Architecture overview

## High-level flow

1. **User** types a message in the chat and sends it.
2. **Frontend** (`Chat` component) calls `POST /api/chat` with `messages` and `chatId`. For the first message, a new chat is created in Supabase; the user message is inserted into `message`.
3. **API** streams the assistant reply via Vercel AI SDK (Google Gemini). On stream finish, the assistant message is written to Supabase; a short chat title is generated in the background.
4. **Client** displays streamed assistant text. In parallel, the PII layer calls `POST /api/pii` with the current message text (debounced). Returned ranges are used to wrap PII in blur spoilers.

## Data flow

```
User input → useChat → POST /api/chat
                           ↓
              Supabase (chat, message) + stream to client
                           ↓
              Assistant message content → usePiiRanges (debounced)
                           ↓
              POST /api/pii → Gemini → ranges
                           ↓
              segmentizeContent(content, ranges) → PiiSpoiler for each PII segment
```

## Key components

| Layer        | Responsibility |
|-------------|----------------|
| `chat.tsx`  | Chat UI, `useChat`, sidebar integration, message list; passes assistant content to PII-aware renderer. |
| `assistant-message-content.tsx` | Renders streamed assistant text; uses `usePiiRanges` and `message-content` to show spoilers. |
| `message-content.tsx` | Splits content by PII ranges and renders text + `PiiSpoiler` segments. |
| `pii-spoiler.tsx` | Blur/reveal toggle (click to show, click to hide). |
| `use-pii-ranges.ts` | Debounced PII detection per message; cancels previous request on content change. |
| `lib/pii.ts` | `detectPii(text)` → `POST /api/pii`, `segmentizeContent(content, ranges)` → segments. |
| `api/chat/route.ts` | Stream completion, Supabase writes, title generation. |
| `api/pii/route.ts` | Lightweight Gemini call to return PII ranges as JSON. |

## Routing

- `/` — Renders `<Chat />` with no `id`; new chat UUID is generated, URL can update to `/chat/[id]` after first message.
- `/chat/[id]` — Loads messages from Supabase for `id`, passes them as `initialMessages` to `<Chat key={id} />` so the chat hydrates correctly when navigating between chats.

## State and persistence

- **Chat list** — Fetched in `Sidebar` from Supabase; refreshed on mount and on `chat-created` custom event (fired after first message is sent and chat is created).
- **Messages for current chat** — Either from `useChat` (during streaming) or from Supabase on `/chat/[id]` load. New messages and streamed content are appended by the AI SDK; assistant message is persisted in `onFinish`.
- **PII ranges** — Held in component state per message via `usePiiRanges`; not persisted. Re-detection runs when the user reopens a chat (content is the same, so API may be called again unless caching is added).
