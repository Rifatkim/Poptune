-- Poptune initial schema + strict Row Level Security
-- Target project ref: zkvwqlncokcprnsbdkzb

create schema if not exists private;

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Pendengar',
  avatar_url text,
  created_at timestamptz not null default now()
);

-- 2. Playlists
create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  pigment text not null default '#FFD23F' check (pigment ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists playlists_owner_idx on public.playlists (owner_id, updated_at desc);

-- 3. Playlist Tracks
create table if not exists public.playlist_tracks (
  playlist_id uuid not null references public.playlists (id) on delete cascade,
  deezer_track_id bigint not null,
  position int not null default 0,
  added_at timestamptz not null default now(),
  track_snapshot jsonb not null,
  primary key (playlist_id, deezer_track_id)
);

create index if not exists playlist_tracks_position_idx on public.playlist_tracks (playlist_id, position asc);

-- 4. Liked Tracks
create table if not exists public.liked_tracks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  deezer_track_id bigint not null,
  liked_at timestamptz not null default now(),
  track_snapshot jsonb not null,
  primary key (user_id, deezer_track_id)
);

create index if not exists liked_tracks_user_time_idx on public.liked_tracks (user_id, liked_at desc);

-- 5. Recent Plays
create table if not exists public.recent_plays (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  deezer_track_id bigint not null,
  played_at timestamptz not null default now(),
  track_snapshot jsonb not null
);

create index if not exists recent_plays_user_played_idx on public.recent_plays (user_id, played_at desc);

-- Auto-create profile row on signup (isolated in private schema)
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      split_part(coalesce(new.email, 'Pendengar'), '@', 1)
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Enable RLS on all public tables
alter table public.profiles enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_tracks enable row level security;
alter table public.liked_tracks enable row level security;
alter table public.recent_plays enable row level security;

-- Profiles policies
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Playlists policies
create policy "playlists_select_own" on public.playlists
  for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "playlists_insert_own" on public.playlists
  for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "playlists_update_own" on public.playlists
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "playlists_delete_own" on public.playlists
  for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- Playlist Tracks policies
create policy "playlist_tracks_select_own" on public.playlist_tracks
  for select to authenticated
  using (
    exists (
      select 1 from public.playlists p
      where p.id = playlist_id and p.owner_id = (select auth.uid())
    )
  );

create policy "playlist_tracks_insert_own" on public.playlist_tracks
  for insert to authenticated
  with check (
    exists (
      select 1 from public.playlists p
      where p.id = playlist_id and p.owner_id = (select auth.uid())
    )
  );

create policy "playlist_tracks_update_own" on public.playlist_tracks
  for update to authenticated
  using (
    exists (
      select 1 from public.playlists p
      where p.id = playlist_id and p.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.playlists p
      where p.id = playlist_id and p.owner_id = (select auth.uid())
    )
  );

create policy "playlist_tracks_delete_own" on public.playlist_tracks
  for delete to authenticated
  using (
    exists (
      select 1 from public.playlists p
      where p.id = playlist_id and p.owner_id = (select auth.uid())
    )
  );

-- Liked Tracks policies
create policy "liked_tracks_select_own" on public.liked_tracks
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "liked_tracks_insert_own" on public.liked_tracks
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "liked_tracks_delete_own" on public.liked_tracks
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Recent Plays policies
create policy "recent_plays_select_own" on public.recent_plays
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "recent_plays_insert_own" on public.recent_plays
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "recent_plays_delete_own" on public.recent_plays
  for delete to authenticated
  using ((select auth.uid()) = user_id);
