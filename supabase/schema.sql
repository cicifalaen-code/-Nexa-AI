create table if not exists public.session_messages (
  id bigint generated always as identity primary key,
  chat_id bigint not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists session_messages_chat_created_idx
  on public.session_messages (chat_id, created_at desc);
alter table public.session_messages enable row level security;
-- Access is performed only by the server using the Supabase service-role key.
