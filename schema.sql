-- Supabase: todos tablosu
-- Dashboard > SQL Editor'a yapıştırıp çalıştır.

create table if not exists public.todos (
  id          bigint generated always as identity primary key,
  text        text not null,
  done        boolean not null default false,
  inserted_at timestamptz not null default now()
);

-- Row Level Security'yi aç
alter table public.todos enable row level security;

-- Basit/public uygulama: kimlik doğrulaması yok, anon anahtarına tam erişim.
-- NOT: Bu, anon key'i bilen herkesin görevleri okuyup yazabileceği anlamına gelir.
-- Gerçek/çok kullanıcılı bir uygulamada bunun yerine auth + kullanıcı bazlı policy kullan.
drop policy if exists "anon full access" on public.todos;
create policy "anon full access"
  on public.todos
  for all
  to anon
  using (true)
  with check (true);
