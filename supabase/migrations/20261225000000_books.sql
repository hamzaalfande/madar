-- Madar library: books are managed separately from articles and reader submissions.
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 180),
  author text not null default '',
  category text not null check (char_length(category) between 2 and 80),
  description text not null check (char_length(description) between 10 and 12000),
  file_path text not null,
  file_url text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists books_published_idx on public.books (published_at desc) where status = 'published';
alter table public.books enable row level security;

drop policy if exists "Public can read published books" on public.books;
create policy "Public can read published books" on public.books
  for select to anon, authenticated using (status = 'published');

drop policy if exists "Founder manages books" on public.books;
create policy "Founder manages books" on public.books
  for all to authenticated
  using ((auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com');

grant select on public.books to anon, authenticated;
grant insert, update, delete on public.books to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('madar-books', 'madar-books', true, 52428800, array['application/pdf'])
on conflict (id) do update set public = true, file_size_limit = 52428800, allowed_mime_types = array['application/pdf'];

-- Public buckets serve downloads by URL without a SELECT policy. Keep object listing
-- restricted to the founder; Storage still enforces INSERT/DELETE policies.
drop policy if exists "Public can read Madar books" on storage.objects;
drop policy if exists "Founder can inspect Madar books" on storage.objects;
create policy "Founder can inspect Madar books" on storage.objects
  for select to authenticated using (
    bucket_id = 'madar-books' and (auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com'
  );

drop policy if exists "Founder uploads Madar books" on storage.objects;
create policy "Founder uploads Madar books" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'madar-books' and (auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com'
  );

drop policy if exists "Founder updates Madar books" on storage.objects;
create policy "Founder updates Madar books" on storage.objects
  for update to authenticated using (
    bucket_id = 'madar-books' and (auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com'
  ) with check (
    bucket_id = 'madar-books' and (auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com'
  );

drop policy if exists "Founder deletes Madar books" on storage.objects;
create policy "Founder deletes Madar books" on storage.objects
  for delete to authenticated using (
    bucket_id = 'madar-books' and (auth.jwt() ->> 'email') = 'hamzarakan07@gmail.com'
  );
