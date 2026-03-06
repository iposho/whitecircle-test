-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create Chat table
create table public.chat (
    id uuid default uuid_generate_v4() primary key,
    title text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Message table
create table public.message (
    id uuid default uuid_generate_v4() primary key,
    chat_id uuid references public.chat(id) on delete cascade not null,
    role text not null check (role in ('user', 'assistant', 'system', 'data')),
    content text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS (Row Level Security) - standard practice, even if policies are added later
alter table public.chat enable row level security;
alter table public.message enable row level security;

-- Index for loading messages by chat (used in chat page and API)
create index if not exists message_chat_id_created_at_idx on public.message (chat_id, created_at);

-- Basic default policies allowing all operations for anon (assuming basic setup, adjust as needed or remove if using service role only)
create policy "Allow anon full access on chat" on public.chat for all using (true) with check (true);
create policy "Allow anon full access on message" on public.message for all using (true) with check (true);
