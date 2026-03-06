# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- PII safety layer: async detection of personally identifiable information in assistant messages.
- Blur spoilers for detected PII (click to reveal, click to hide; Twitter-style).
- `POST /api/pii` endpoint for PII range detection (regex + OpenAI gpt-4o-mini).
- `usePiiRanges` hook with debounced detection and request cancellation.
- PII module `src/lib/pii/`: segmentizeContent(), detectPii(), regex, types.
- Vitest and React Testing Library; tests for PII helpers and message content with spoilers.
- Documentation: `docs/ARCHITECTURE.md`, `docs/PII_TEST_PROMPTS.md`, `docs/DATABASE.md`, `docs/DEPLOYMENT.md`, `docs/SUPABASE_AND_REACT_REVIEW.md`.
- README and docs in English (stack, setup, instructions).

### Changed

- README rewritten with full project description, tech stack, and getting started.
- Supabase/React review and PII test prompts translated and updated in English.

---

## [0.1.0] — Initial release

### Added

- Next.js 16 (App Router) chat application.
- Chat UI with sidebar: list of chats, create new chat, open by ID.
- Streaming assistant replies via Vercel AI SDK and Google Gemini.
- Supabase persistence: `chat` and `message` tables; messages loaded on `/chat/[id]`.
- Auto-generated chat titles from first user message (Gemini).
- Supabase migration `init.sql` with RLS and index on `(chat_id, created_at)`.
- Basic UI components (button, input, scroll area, skeleton) and Tailwind CSS 4.

### Fixed

- API: support AI SDK message format (`content` and `parts`); `getMessageText()` to avoid `substring` on undefined.
- Chat ID and navigation: correct `chatId` and `key={id}` when switching between chats so `useChat` gets the right `initialMessages`.

[Unreleased]: https://github.com/your-org/whitecircle-test/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/your-org/whitecircle-test/releases/tag/v0.1.0
