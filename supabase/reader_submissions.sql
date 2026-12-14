-- Madar reader community: run this script once in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.reader_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  type text not null check (type in ('comment','question','idea','objection')),
  content text not null check (char_length(content) between 8 and 4000),
  status text not null default 'pending' check (status in ('pending','published','rejected')),
  reply text,
  created_at timestamptz not null default now()
);

alter table public.reader_submissions enable row level security;

drop policy if exists "Anyone can submit to Madar" on public.reader_submissions;
create policy "Anyone can submit to Madar"
on public.reader_submissions for insert to anon, authenticated
with check (status = 'pending');

drop policy if exists "Anyone can read published Madar submissions" on public.reader_submissions;
create policy "Anyone can read published Madar submissions"
on public.reader_submissions for select to anon, authenticated
using (status = 'published');

grant insert on public.reader_submissions to anon, authenticated;
grant select on public.reader_submissions to anon, authenticated;
