-- Poptune migration 0002: Followed Artists + Profile Avatars Storage
-- Run this in Supabase SQL Editor for project zkvwqlncokcprnsbdkzb

-- 1. Followed Artists table
create table if not exists public.followed_artists (
  user_id uuid not null references public.profiles (id) on delete cascade,
  deezer_artist_id bigint not null,
  followed_at timestamptz not null default now(),
  artist_snapshot jsonb not null,
  primary key (user_id, deezer_artist_id)
);

create index if not exists followed_artists_user_time_idx
  on public.followed_artists (user_id, followed_at desc);

alter table public.followed_artists enable row level security;

create policy "followed_artists_select_own" on public.followed_artists
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "followed_artists_insert_own" on public.followed_artists
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "followed_artists_delete_own" on public.followed_artists
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 2. Public Storage Bucket for Profile Avatars
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- Anyone can view public avatar images
create policy "avatars_public_read" on storage.objects
  for select to public
  using (bucket_id = 'avatars');

-- Authenticated users can upload, update, and delete only inside their own <uid>/ folder
create policy "avatars_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "avatars_update_own" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "avatars_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
