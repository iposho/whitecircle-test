# Review: Supabase, data patterns, and useEffect

## 1. Fixed API bug

**Issue:** `TypeError: Cannot read properties of undefined (reading 'substring')` in `src/app/api/chat/route.ts:16`.

**Cause:** In AI SDK 5.0+, messages use the `parts` format (array of `{ type, text }`) instead of a string `content`. The code was reading `latestMessage.content`, which was `undefined` for new messages.

**Fix:**
- Added `getMessageText(msg)` to extract text from both `content` and `parts`.
- Added validation: require `messages` to be a non-empty array; return 400 otherwise.
- DB writes only when `latestText` is present; chat title uses a safe `slice`.
- Supabase insert errors are logged with `console.error`.

---

## 2. Supabase connection

### Current setup

- **Single client** in `src/lib/supabase.ts`: `createClient(url, anonKey)`.
- Used on both **server** (API route, RSC on `chat/[id]`) and **client** (Sidebar).

### Notes

| Aspect | Status | Comment |
|--------|--------|---------|
| Single client | ⚠️ | For production with auth, typically use separate `createBrowserClient` and server client (cookie/session). Anon key everywhere is fine for demo/test. |
| Env vars | ⚠️ | `NEXT_PUBLIC_*` is exposed in the browser. For server-only secrets use a key without `NEXT_PUBLIC_`. |
| RLS | ⚠️ | RLS is enabled in `init.sql`, but policies `using (true) with check (true)` allow full access. For production, restrict by user/role. |

Recommendation: keep one client until auth is added; then introduce a server client with `createServerClient` and scope access via RLS.

---

## 3. Reading data

### Chat page (RSC)

```ts
// src/app/chat/[id]/page.tsx
const { data: messages, error } = await supabase
  .from('message')
  .select('*')
  .eq('chat_id', id)
  .order('created_at', { ascending: true });
```

- Plus: data loads on the server, no “page → request” waterfall.
- Minuses:
  - No caching (every visit = new request). Consider `unstable_cache` or `fetch` with `next: { revalidate }`.
  - On error only `console.error`; UI gets an empty array. For invalid `id`, consider `notFound()`.

### Sidebar

```ts
const fetchChats = async () => {
  const { data, error } = await supabase.from('chat').select('*').order('created_at', { ascending: false });
  if (data && !error) setChats(data);
};
useEffect(() => {
  fetchChats();
  const handleNewChat = () => fetchChats();
  window.addEventListener('chat-created', handleNewChat);
  return () => window.removeEventListener('chat-created', handleNewChat);
}, []);
```

- Plus: listening for `chat-created` refreshes the list after a chat is created.
- Minuses:
  - No request cancellation on unmount (response may arrive after unmount and call `setChats`).
  - No error handling in the UI.
  - The 500 ms delay before firing the event in Chat (`setTimeout(..., 500)`) is brittle; better to fire after the chat is actually created (e.g. after API response).

Recommendation: use an `AbortController` in `fetchChats` and a `mounted` check before `setChats`, or use Supabase Realtime to subscribe to `chat` and remove the timeout.

---

## 4. Writing data

### API route

- Create chat: `insert` into `chat` on first message.
- Messages: `insert` into `message` (user before stream, assistant in `onFinish`).
- Errors are only logged; the client is not informed. Chat and stream continue even if the DB write fails.

Recommendations:
- For “create chat + first message”, consider a single transaction (e.g. Supabase RPC).
- Critical failures (e.g. unable to create chat) could be surfaced in the response or via another mechanism without breaking the stream.

---

## 5. Patterns and risks

### 5.1 Message format (content vs parts)

- Client (`chat.tsx`) uses `getMessageContent(m)` supporting both `content` and `parts`.
- Server API uses equivalent `getMessageText`.
- RSC maps messages to `{ id, role, content }`. `useChat` may expect this for hydration; if the SDK moves to `parts` for `initialMessages`, formats could diverge. Check AI SDK docs for the current `initialMessages` shape.

### 5.2 chatId and navigation

- Before: `const [chatId] = useState(() => id || uuidv4())` — when navigating from `/chat/A` to `/chat/B`, `chatId` stayed `A`.
- Now: `chatId = id ?? newChatUuid` and `<Chat key={id} ... />` on the page so the component remounts on chat change and `useChat` gets the correct `id` and `initialMessages`.

### 5.3 Security and validation

- POST body is not validated with Zod; only presence and type of `messages` are checked. For production, validate `chatId` (UUID) and limit payload size/type.

### 5.4 DB indexes

The migration includes an index on `(chat_id, created_at)` for message loads. See `supabase/migrations/init.sql`.

---

## 6. useEffect in this codebase

### Chat.tsx

```ts
useEffect(() => {
  if (scrollRef.current) {
    scrollRef.current.scrollIntoView({ behavior: 'smooth' });
  }
}, [messages]);
```

- Purpose: scroll to bottom when messages change.
- Assessment: fine; dependency `[messages]` is correct. For very frequent updates (streaming), throttling could be added, but current usage is acceptable.

### Sidebar

- Cleanup of the `chat-created` listener in the effect return is correct.
- Missing: cancel in-flight fetch on unmount. Use a `mounted` flag or `AbortController` and check before calling `setChats`. (Supabase JS does not accept a `signal` in these calls, so a `mounted` check is sufficient.)

---

## 7. Checklist

| Topic | Status |
|-------|--------|
| `substring` error in API | Fixed (getMessageText + validation) |
| chatId on navigation | Fixed (id ?? newChatUuid + key={id}) |
| Supabase errors in API | Logged |
| Race on unmount in Sidebar | Recommended: mounted flag / AbortController |
| Index on message | Added in migration (chat_id, created_at) |
| RLS policies | To be tightened for production |
| API body validation | Recommended: Zod for messages and chatId |

Code changes (route, Chat, page) are in place; table recommendations can be applied as needed.
