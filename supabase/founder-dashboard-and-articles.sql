-- Madar founder dashboard and article publishing.
-- Run once in Supabase SQL Editor after the reader_submissions table exists.

alter table public.reader_submissions enable row level security;
drop policy if exists "Madar admin can read all submissions" on public.reader_submissions;
create policy "Madar admin can read all submissions"
on public.reader_submissions for select to authenticated
using ((auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com');

drop policy if exists "Madar admin can update submissions" on public.reader_submissions;
create policy "Madar admin can update submissions"
on public.reader_submissions for update to authenticated
using ((auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com')
with check ((auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com');

grant select, update on public.reader_submissions to authenticated;

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 180),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,180}$'),
  excerpt text not null default '' check (char_length(excerpt) <= 500),
  category text not null default 'عام' check (char_length(category) between 2 and 60),
  content text not null check (char_length(content) between 1 and 30000),
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.articles add column if not exists category text not null default 'عام' check (char_length(category) between 2 and 60);

create index if not exists articles_published_at_idx on public.articles (published_at desc) where status = 'published';
alter table public.articles enable row level security;

drop policy if exists "Anyone can read published Madar articles" on public.articles;
create policy "Anyone can read published Madar articles"
on public.articles for select to anon, authenticated
using (status = 'published');

drop policy if exists "Madar admin can read all articles" on public.articles;
create policy "Madar admin can read all articles"
on public.articles for select to authenticated
using ((auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com');

drop policy if exists "Madar admin can insert articles" on public.articles;
create policy "Madar admin can insert articles"
on public.articles for insert to authenticated
with check ((auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com');

drop policy if exists "Madar admin can update articles" on public.articles;
create policy "Madar admin can update articles"
on public.articles for update to authenticated
using ((auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com')
with check ((auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com');

drop policy if exists "Madar admin can delete articles" on public.articles;
create policy "Madar admin can delete articles"
on public.articles for delete to authenticated
using ((auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com');

grant select on public.articles to anon, authenticated;
grant insert, update, delete on public.articles to authenticated;
