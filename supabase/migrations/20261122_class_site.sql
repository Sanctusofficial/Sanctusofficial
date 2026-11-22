-- Class website content managed from /admin/class.
-- Only the service role (server routes) reads/writes these; RLS on, no policies.

-- Exco members and class spotlights (people pulling weight for the set).
create table if not exists public.class_people (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('exco', 'spotlight')),
  name text not null check (char_length(name) between 1 and 60),
  role text not null check (char_length(role) between 1 and 80),      -- exco role, or spotlight headline
  blurb text check (char_length(blurb) <= 400),
  photo_path text,                                                    -- in the class-photos bucket
  instagram text check (char_length(instagram) <= 40),
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.class_people enable row level security;

-- Birthdays: guests add their own (verified by email + matric). Day/month only.
create table if not exists public.class_birthdays (
  registration_id uuid primary key references public.registrations(id) on delete cascade,
  display_name text not null,
  month smallint not null check (month between 1 and 12),
  day smallint not null check (day between 1 and 31),
  created_at timestamptz not null default now()
);
alter table public.class_birthdays enable row level security;

-- Shoutouts: guests send them; organizers approve before they go public.
create table if not exists public.class_shoutouts (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid references public.registrations(id) on delete set null,
  from_name text not null,
  to_name text not null check (char_length(to_name) between 1 and 60),
  message text not null check (char_length(message) between 1 and 240),
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  created_at timestamptz not null default now()
);
alter table public.class_shoutouts enable row level security;
create index if not exists class_shoutouts_status_idx on public.class_shoutouts(status, created_at desc);

-- Public bucket for exco/spotlight photos (uploaded by organizers).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('class-photos', 'class-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true;
