-- Run this script once in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.reader_submissions (
  id uuid primary key default gen_random_uuid(),
  name varchar(60) not null check (char_length(trim(name)) between 2 and 60),
  type text not null check (type in ('comment', 'question', 'idea', 'objection')),
  content varchar(4000) not null check (char_length(trim(content)) between 8 and 4000),
  reply varchar(4000),
  status text not null default 'pending' check (status in ('pending', 'published', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists reader_submissions_status_created_idx
  on public.reader_submissions (status, created_at desc);

alter table public.reader_submissions enable row level security;

drop policy if exists "Anyone can submit for review" on public.reader_submissions;
create policy "Anyone can submit for review"
  on public.reader_submissions for insert
  to anon, authenticated
  with check (status = 'pending');

drop policy if exists "Anyone can read published submissions" on public.reader_submissions;
create policy "Anyone can read published submissions"
  on public.reader_submissions for select
  to anon, authenticated
  using (status = 'published');

-- Administrative reads and updates use SUPABASE_SERVICE_ROLE_KEY on the server only.
-- Never expose the service-role key in a NEXT_PUBLIC_* variable or browser code.


-- Editable public library, articles, and discovery entries.
create table if not exists public.madar_content (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('article', 'book', 'discovery')),
  title varchar(160) not null,
  summary varchar(500) not null default '',
  body varchar(20000) not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists madar_content_section_status_created_idx
  on public.madar_content (section, status, created_at desc);

alter table public.madar_content enable row level security;

drop policy if exists "Anyone can read published Madar content" on public.madar_content;
create policy "Anyone can read published Madar content"
  on public.madar_content for select
  to anon, authenticated
  using (status = 'published');

-- All content writes are performed by the authenticated server-side admin API.

-- Explicit API-role privileges (RLS policies above still restrict the rows).
grant select, insert on public.reader_submissions to anon, authenticated;
grant select on public.madar_content to anon, authenticated;
