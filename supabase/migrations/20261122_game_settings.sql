-- On/off switches for the live games, so they can be closed after an event
-- (and reopened from /admin/games for the next one).
create table if not exists public.game_settings (
  key text primary key,
  open boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.game_settings enable row level security;

insert into public.game_settings (key, open) values ('quiz', false), ('bingo', false)
on conflict (key) do update set open = excluded.open, updated_at = now();
