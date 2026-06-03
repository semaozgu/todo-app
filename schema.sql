-- Supabase: todos tablosu (kullanıcıya özel + Auth)
-- Dashboard > SQL Editor'a yapıştırıp çalıştır.

create table if not exists public.todos (
  id          bigint generated always as identity primary key,
  text        text not null,
  done        boolean not null default false,
  user_id     uuid references auth.users(id) on delete cascade default auth.uid(),
  inserted_at timestamptz not null default now()
);

-- Mevcut tabloya kolon ekleme (zaten varsa)
alter table public.todos
  add column if not exists user_id uuid references auth.users(id) on delete cascade default auth.uid();

-- Row Level Security
alter table public.todos enable row level security;

-- Her kullanıcı yalnızca kendi görevlerini görür/düzenler.
-- user_id, insert sırasında auth.uid() ile otomatik dolar.
drop policy if exists "anon full access" on public.todos;
drop policy if exists "users manage own todos" on public.todos;
create policy "users manage own todos"
  on public.todos
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
