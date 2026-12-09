# Tech Stack — Poptune

## Ringkasan

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Framework | **Next.js** (App Router, versi stabil terbaru) + **TypeScript** | Permintaan user. Route Handler dipakai sebagai proxy Deezer. |
| Styling | **Tailwind CSS v4** + CSS variables (design tokens) | Token neo-brutalism (border, shadow, warna) mudah dijaga konsisten. |
| Komponen dasar | **shadcn/ui** (Radix) dengan style dirombak total | Aksesibilitas (focus, keyboard, ARIA) sudah beres untuk Dialog, Sheet, dan Slider. Tampilannya kita ganti ke neo-brutal. |
| Animasi | **Motion** (`motion/react`) | Transisi mini player ke Now Playing, efek tekan, dan list. Menghormati reduced-motion. |
| Ikon | **Phosphor Icons** (`@phosphor-icons/react`), weight `bold`/`fill` | Garisnya tebal sehingga cocok dengan border tebal neo-brutal, dan tersedia varian fill untuk state aktif. |
| State player | **Zustand** | Antrean, lagu aktif, dan status play dipakai di banyak layar tanpa prop drilling. |
| Data fetching | **TanStack Query** | Cache hasil Deezer, state loading/error konsisten, retry. |
| Audio | **HTML5 `<audio>`** (satu instance global) + Media Session API | Kontrol di lock screen/notifikasi HP: terasa native. |
| Warna dari cover | **fast-average-color** atau `node-vibrant` | Mengambil warna dominan cover untuk konsep "palet" lagu. |
| Musik | **Deezer Public API** (tanpa API key) | Katalog lengkap termasuk lagu Indonesia, cover HD, chart, dan preview 30 detik. |
| Auth + DB | **Supabase** (Auth + Postgres + RLS) | Gratis, login Google & email siap pakai, sekaligus menyimpan like, playlist, dan riwayat. |
| Deploy | **Vercel** (Hobby, gratis) | Native untuk Next.js; dosen cukup membuka link di HP. |
| Testing | **Playwright** (viewport iPhone/Android) | Cek alur utama dan screenshot visual di ukuran mobile. |

## Login: kenapa Supabase Auth?

| Opsi | Kelebihan | Kekurangan |
|---|---|---|
| **Supabase Auth** ⭐ | Login dan database dalam satu layanan. Google OAuth + email/password gratis. Ada RLS. | Perlu setup project Supabase dan Google Cloud OAuth. |
| Auth.js (NextAuth) | Fleksibel | Tetap perlu database terpisah untuk menyimpan playlist. |
| Clerk | UI login sudah jadi | UI bawaannya sulit dibuat neo-brutal, sehingga konsistensi visual rusak. |
| Login palsu (localStorage) | Paling cepat | Tidak meyakinkan saat demo, data hilang. |

**Keputusan (usulan):** Supabase Auth dengan **Google** + **email & password**, plus **mode tamu**. Data tamu disimpan di `localStorage`. Magic link sengaja **tidak** dipakai karena SMTP bawaan Supabase dibatasi beberapa email per jam, sehingga berisiko gagal saat demo.

## Integrasi Deezer

Semua lewat `app/api/deezer/[...path]/route.ts`, yang mem-proxy ke `https://api.deezer.com/...`, dengan:
- Whitelist endpoint: `search`, `search/track|artist|album`, `chart/0`, `track/:id`, `album/:id`, `artist/:id`, `artist/:id/top`, `genre`, `editorial/0/charts`.
- `revalidate` (cache) 1 jam untuk chart/genre, 5 menit untuk search.
- Normalisasi respons ke tipe internal (`Track`, `Album`, `Artist`) supaya UI tidak bergantung pada bentuk data Deezer.
- **URL `preview` bisa kedaluwarsa:** yang disimpan hanya `deezer_id` + metadata. URL diambil ulang dari `track/:id` sebelum lagu diputar kalau sudah lama.
- Batas rate Deezer kira-kira 50 request per 5 detik per IP. Cache di server mencegah batas ini tersentuh.

## Skema database (Supabase)

```sql
profiles        (id uuid PK = auth.users.id, display_name, avatar_url, created_at)
playlists       (id uuid PK, owner_id → profiles, name, pigment text /*hex warna cover*/, created_at, updated_at)
playlist_tracks (playlist_id → playlists, deezer_track_id bigint, position int, added_at, track_snapshot jsonb, PK(playlist_id, deezer_track_id))
liked_tracks    (user_id → profiles, deezer_track_id bigint, liked_at, track_snapshot jsonb, PK(user_id, deezer_track_id))
recent_plays    (id, user_id → profiles, deezer_track_id, played_at, track_snapshot jsonb)
```
- `track_snapshot` berisi judul, artis, cover, dan durasi, supaya Library tampil instan tanpa memanggil Deezer.
- RLS: setiap tabel hanya bisa dibaca/ditulis oleh pemiliknya (`auth.uid() = owner_id/user_id`).

## Struktur folder

```
app/
  (auth)/welcome, login
  (app)/layout.tsx        ← bottom nav + mini player + audio global
  (app)/page.tsx          ← Home
  (app)/search, library, profile
  (app)/album/[id], artist/[id], playlist/[id]
  (app)/now-playing       ← layar penuh (juga sebagai intercepting route/sheet)
  api/deezer/[...path]
components/ui/            ← primitif neo-brutal (Button, Card, Chip, Slider, Sheet, Toast)
components/music/         ← TrackRow, AlbumCard, MiniPlayer, PlayerControls
lib/deezer.ts, lib/supabase/, stores/player.ts, styles/tokens.css
```

## Variabel lingkungan

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```
(Deezer tidak butuh key. Secret Google OAuth disimpan di dashboard Supabase, bukan di repo.)

## Skill agent yang disalin ke `.agents/skills`

`antislop`, `antislop-copywriting`, `design-taste-frontend`, `emil-design-eng`, `mobile-native`, `ui-ux-pro-max`, `design-system`, `ui-styling`, `shadcn`, `brand`, `logo-design`, `supabase`, `supabase-postgres-best-practices`, `security-and-hardening`, `playwright`, `debugging-and-error-recovery`, `planning-and-task-breakdown`.
