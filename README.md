# Whitecircle Test

A Next.js chat application with AI streaming, Supabase persistence, and an optional PII (Personally Identifiable Information) safety layer that blurs sensitive data in assistant messages.

## Tech stack

- **Framework:** [Next.js 16](https://nextjs.org) (App Router)
- **UI:** React 19, [Tailwind CSS 4](https://tailwindcss.com), [Radix UI](https://radix-ui.com), [Lucide](https://lucide.dev)
- **AI:** [Vercel AI SDK](https://sdk.vercel.ai) with [OpenAI](https://platform.openai.com) (gpt-4o-mini, streaming)
- **Database:** [Supabase](https://supabase.com) (PostgreSQL)
- **Language:** TypeScript 5
- **Testing:** [Vitest](https://vitest.dev), [Testing Library](https://testing-library.com/react)

## Features

- **Chat UI** — Sidebar with chat list, create new chat, open existing chat by ID.
- **Streaming responses** — Assistant replies stream in real time via the AI SDK.
- **Persistence** — Chats and messages stored in Supabase; messages loaded on `/chat/[id]`.
- **Auto titles** — First user message is used to generate a short chat title via OpenAI.
- **PII safety layer** — Assistant message text is analyzed for PII (email, phone, names, etc.); detected ranges are shown as blur spoilers (click to reveal, click again to hide).

## Getting started

### Prerequisites

- Node.js 18+
- npm (or yarn/pnpm)

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy the example env file and fill in your keys:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

| Variable | Description |
|----------|-------------|
| `OPENAI_API_KEY` | OpenAI API key from [platform.openai.com/api-keys](https://platform.openai.com/api-keys) (used for chat and PII detection) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous (public) key |

### 3. Database setup

Run the Supabase migration to create `chat` and `message` tables:

1. Create a project in the [Supabase dashboard](https://supabase.com/dashboard) or use the Supabase CLI.
2. In the SQL Editor, run the contents of `supabase/migrations/init.sql`.

See [docs/DATABASE.md](docs/DATABASE.md) for schema details.

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You can start a new chat; the first message creates a chat and streams the assistant reply. Open an existing chat via the sidebar or by navigating to `/chat/[id]`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest once |
| `npm run test:watch` | Run Vitest in watch mode |

## Project structure

```
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts   # Chat completion + Supabase write
│   │   └── pii/route.ts    # PII detection (OpenAI)
│   ├── chat/[id]/page.tsx  # Chat page (loads messages from DB)
│   ├── layout.tsx
│   └── page.tsx            # Home → Chat
├── components/
│   ├── chat/                          # Chat UI and message rendering
│   │   ├── chat.tsx                   # Main chat, useChat
│   │   ├── message-content.tsx        # Segment text by PII ranges
│   │   ├── assistant-message-content.tsx
│   │   ├── pii-spoiler.tsx            # Blur/reveal toggle
│   │   └── index.ts                   # export Chat
│   ├── layout/
│   │   └── sidebar.tsx                # Chat list, new chat
│   └── ui/                            # Buttons, input, scroll, skeleton
├── hooks/
│   └── use-pii-ranges.ts   # Debounced PII detection per message
├── lib/
│   ├── ai/                 # Prompts, tools
│   ├── pii/                # PII detection: index, constants, regex, types
│   ├── supabase.ts         # Supabase client
│   └── utils.ts
└── types/
docs/                        # Architecture, PII, DB review (see below)
```

## Documentation

- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Deploy to Vercel (env, Supabase, limits)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — High-level architecture and data flow
- [docs/PII_TEST_PROMPTS.md](docs/PII_TEST_PROMPTS.md) — PII safety layer: test prompts and blurring behaviour
- [docs/PII_TEST_PROMPTS.md](docs/PII_TEST_PROMPTS.md) — Test prompts to verify PII blurring
- [docs/DATABASE.md](docs/DATABASE.md) — Supabase schema and usage notes
- [docs/SUPABASE_AND_REACT_REVIEW.md](docs/SUPABASE_AND_REACT_REVIEW.md) — Supabase/React patterns and recommendations

## Deployment

The app is ready to deploy on [Vercel](https://vercel.com). For a step-by-step guide (env vars, Supabase, Vercel plan limits), see **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**. Summary:

1. Import the repo in Vercel (Next.js is auto-detected).
2. Set environment variables: `OPENAI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Ensure Supabase migration has been run and the deployment URL is allowed if you restrict origins.
4. Deploy. Note: the chat API uses a 30s streaming window; on Vercel Hobby (10s limit) responses may be cut off—see docs/DEPLOYMENT.md for options.

## License

Private / internal use.
