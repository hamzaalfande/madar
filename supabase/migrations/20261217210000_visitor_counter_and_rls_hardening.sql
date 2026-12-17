-- Unique visitor counter for Madar.
create table if not exists public.madar_visitors (
  visitor_id uuid primary key,
  first_seen_at timestamptz not null default now()
);

alter table public.madar_visitors enable row level security;
revoke all on table public.madar_visitors from anon, authenticated;
grant insert on public.madar_visitors to anon, authenticated;
drop policy if exists "Madar visitors can register" on public.madar_visitors;
create policy "Madar visitors can register"
  on public.madar_visitors for insert to anon, authenticated
  with check (true);

-- Keep the raw visitor identifiers private; expose only the aggregate count.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.madar_visitor_total()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::bigint from public.madar_visitors;
$$;

revoke all on function private.madar_visitor_total() from public;
grant execute on function private.madar_visitor_total() to anon, authenticated;

drop view if exists public.madar_visitor_totals;
create view public.madar_visitor_totals
with (security_invoker = true)
as
select private.madar_visitor_total() as total_visitors;

revoke all on public.madar_visitor_totals from public;
grant select on public.madar_visitor_totals to anon, authenticated;

-- Remove execution rights from an unnecessary public SECURITY DEFINER helper.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- Restrict public read policies to anonymous visitors; authenticated access is admin-only.
drop policy if exists "Anyone can read published Madar articles" on public.articles;
create policy "Anyone can read published Madar articles"
  on public.articles for select to anon
  using (status = 'published');

drop policy if exists "Allow reading published submissions" on public.reader_submissions;
create policy "Allow reading published submissions"
  on public.reader_submissions for select to anon
  using (status = 'published');

drop policy if exists "Madar admin can delete articles" on public.articles;
create policy "Madar admin can delete articles"
  on public.articles for delete to authenticated
  using (((select auth.jwt()) ->> 'email') = 'hamzarakan07@gmail.com');

drop policy if exists "Madar admin can insert articles" on public.articles;
create policy "Madar admin can insert articles"
  on public.articles for insert to authenticated
  with check (((select auth.jwt()) ->> 'email') = 'hamzarakan07@gmail.com');

drop policy if exists "Madar admin can read all articles" on public.articles;
create policy "Madar admin can read all articles"
  on public.articles for select to authenticated
  using (((select auth.jwt()) ->> 'email') = 'hamzarakan07@gmail.com');

drop policy if exists "Madar admin can update articles" on public.articles;
create policy "Madar admin can update articles"
  on public.articles for update to authenticated
  using (((select auth.jwt()) ->> 'email') = 'hamzarakan07@gmail.com')
  with check (((select auth.jwt()) ->> 'email') = 'hamzarakan07@gmail.com');

drop policy if exists "Madar admin can read all submissions" on public.reader_submissions;
create policy "Madar admin can read all submissions"
  on public.reader_submissions for select to authenticated
  using (((select auth.jwt()) ->> 'email') = 'hamzarakan07@gmail.com');

drop policy if exists "Madar admin can update submissions" on public.reader_submissions;
create policy "Madar admin can update submissions"
  on public.reader_submissions for update to authenticated
  using (((select auth.jwt()) ->> 'email') = 'hamzarakan07@gmail.com')
  with check (((select auth.jwt()) ->> 'email') = 'hamzarakan07@gmail.com');
