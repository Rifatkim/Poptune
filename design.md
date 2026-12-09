# Design — Poptune

> Neo-brutalism yang **disiplin**: berani tapi terbaca. Setiap warna, garis, dan gerak punya fungsi.
> Semua nilai di bawah adalah usulan awal. Validasi saat implementasi dengan skill `design-taste-frontend`, `ui-ux-pro-max`, dan `emil-design-eng`.

## 1. Prinsip desain

1. **Ink on paper.** Latar kertas krem, garis tinta hitam. Kesannya seperti zine/poster seni.
2. **Warna = makna.** Warna aksen hanya untuk status atau aksi (IMK5: *"Color should be functional, not decorative"*). Yang boleh "bebas" hanyalah **palet cover**, karena itu identitas tiap lagu.
3. **Satu fokus per layar.** Hanya satu elemen dengan shadow terbesar dan warna terkuat di tiap layar, yaitu aksi utamanya.
4. **Ruang kosong adalah bagian desain.** Border tebal butuh ruang bernapas, jadi spacing dibuat longgar.
5. **Fisik dan taktil.** Tombol "turun" saat ditekan (shadow hilang): feedback yang terlihat dan terasa.

## 2. Design tokens

### Warna
| Token | Hex | Fungsi (bukan hiasan) |
|---|---|---|
| `--paper` | `#FFF4E2` | Latar utama (mode terang) |
| `--ink` | `#121212` | Teks, border, shadow |
| `--ink-muted` | `#4A4A4A` | Teks sekunder (kontras ≥ 7:1 di atas paper) |
| `--card` | `#FFFFFF` | Permukaan kartu/sheet |
| `--now` | `#FFD23F` (kuning) | **Sedang diputar / aktif**: lagu aktif, tab aktif, tombol play utama |
| `--love` | `#FF5C8A` (pink) | **Disukai**: ikon hati, Liked Songs |
| `--action` | `#3D5AFE` (biru) | Link/aksi sekunder, focus ring |
| `--ok` | `#2BB673` (hijau) | Sukses (toast "Ditambahkan") |
| `--danger` | `#FF4D3D` (merah) | Hapus/error |
| `--pigment` | dinamis | Warna dominan cover lagu, hanya untuk latar Now Playing & header detail |

Mode gelap (P1): `--paper` → `#141414`, `--ink` → `#FFF4E2`, shadow tetap hitam pekat dengan border terang.

Aturan pendukung (IMK3/IMK7: jangan hanya mengandalkan warna): status selalu punya **bentuk/ikon kedua**. Lagu aktif = kuning **+** ikon equalizer bergerak. Disukai = pink **+** hati terisi (fill).

### Tipografi
| Peran | Font | Ukuran / tebal |
|---|---|---|
| Display (judul layar, nama lagu di Now Playing) | **Bricolage Grotesque** | 32–40px / 800, `letter-spacing: -0.02em` |
| Heading section | Bricolage Grotesque | 20–22px / 700 |
| Body / judul lagu di list | **Geist** | 15–16px / 500–600 |
| Meta (artis, jumlah lagu) | Geist | 13–14px / 400, `--ink-muted` |
| Angka & durasi | **Geist Mono** | 12–13px, `tabular-nums` |

Hierarki maksimal 4 tingkat per layar. Judul panjang dipotong dengan ellipsis di list, tapi di Now Playing berjalan perlahan (marquee) dan berhenti kalau reduced-motion aktif.

### Garis, sudut, bayangan
| Token | Nilai |
|---|---|
| `--border` | `2.5px solid var(--ink)` (kartu, tombol), `2px` untuk elemen kecil |
| `--radius` | `12px` kartu, `999px` chip & tombol bulat, `8px` cover kecil |
| `--shadow-sm` | `3px 3px 0 var(--ink)` |
| `--shadow-md` | `5px 5px 0 var(--ink)` |
| `--shadow-lg` | `8px 8px 0 var(--ink)` (**hanya** aksi utama per layar) |
| Pressed | `translate(3px,3px)` + shadow `0`, durasi 90ms |

Tanpa blur, tanpa gradien (kecuali pigment di Now Playing yang memudar ke `--paper`).

### Spacing & grid
- Skala 4px: `4, 8, 12, 16, 20, 24, 32, 40, 56`.
- Margin layar `20px`; grid **4 kolom** dengan gutter `12px`. Kartu album 2 kolom (span 2), carousel horizontal untuk "Terakhir diputar".
- Target sentuh minimal **44×44px**; tombol play utama **72px**.

### Motion
| Interaksi | Durasi / easing |
|---|---|
| Tekan tombol | 90ms, `ease-out` |
| Mini player → Now Playing | 320ms, shared layout (cover membesar) |
| Toast masuk/keluar | 200ms slide dari atas + sedikit rotasi (-1°) |
| Equalizer "now playing" | loop 3 batang |
| `prefers-reduced-motion` | semua jadi fade 120ms, marquee & equalizer berhenti |

## 3. Komponen inti

| Komponen | Spesifikasi singkat |
|---|---|
| **Button** | Primary: bg `--now`, border, `--shadow-md`. Secondary: bg `--card`. Destructive: bg `--danger`. Selalu ikon + teks, kecuali ikon yang sudah universal (play/pause) yang tetap diberi `aria-label`. |
| **TrackRow** | Cover 48px (border 2px), judul + artis, durasi mono, tombol ⋯ (44px). Saat aktif: bg `--now` + equalizer. Tekan baris = putar. |
| **AlbumCard** | Cover persegi dengan border + `--shadow-sm`, sedikit diputar (±1.5°) secara bergantian sebagai sentuhan "galeri seni"; lurus kembali saat ditekan. |
| **Chip** | Pill border 2px. Aktif = bg `--ink`, teks `--paper`. |
| **MiniPlayer** | Menempel di atas bottom nav; bg `--pigment` versi pucat, progress bar 3px di tepi atas, tombol like & play 44px. |
| **BottomNav** | 4 tab: Home, Search, Library, Profile. Ikon + label (IMK5: ikon wajib berlabel). Tab aktif: ikon fill + pill kuning di belakang. |
| **Slider (seek/volume)** | Track 6px dengan border, thumb kotak 20px dengan shadow. Area sentuh 44px tinggi. |
| **Sheet (aksi lagu)** | Bottom sheet dengan handle, daftar aksi berikon: Tambah ke playlist, Suka, Lihat artis, Lihat album, Bagikan. |
| **Toast** | Kartu kecil dengan border dan shadow, ikon status + teks + tombol "Urungkan" (untuk aksi hapus). |
| **Skeleton** | Blok `--card` dengan border putus-putus (dashed). Tetap neo-brutal, tanpa shimmer abu-abu generik. |
| **Empty state** | Ilustrasi garis sederhana + kalimat jelas + satu tombol aksi. |

## 4. Layar (sketsa teks)

**Home**
```
┌──────────────────────────────┐
│ Selamat malam, Rifa     (◉) │  ← display 32px
│ [Semua] [Musik] [Indonesia]  │  ← chips
│ TERAKHIR DIPUTAR             │
│ ▢ ▢ ▢ →  (carousel kartu)    │
│ TOP INDONESIA          Semua›│
│ ┌────┐ ┌────┐                │
│ │ ▢  │ │ ▢  │  ← kartu miring│
│ └────┘ └────┘                │
├──────────────────────────────┤
│ ▢ Judul • Artis    ♥  ▶     │  ← mini player
│ ⌂ Home  ⌕ Cari  ▤ Library  ◉ │
└──────────────────────────────┘
```

**Now Playing**
```
┌──────────────────────────────┐
│ ˅            DARI ALBUM    ⋯ │
│   (latar = pigment cover)    │
│   ┌──────────────────────┐   │
│   │      COVER BESAR     │   │  ← border 3px, shadow-lg
│   └──────────────────────┘   │
│ Judul Lagu Besar          ♥  │
│ Nama Artis                   │
│ ■■■■■■■□□□□□□  0:12 / 0:30   │
│  ⤮    ⏮    [ ▶ ]    ⏭    ↻  │  ← play 72px kuning
│ ▤ Antrean          ⇪ Bagikan │
└──────────────────────────────┘
```

**Search:** kolom cari besar (border tebal, ikon kiri, tombol hapus kanan) → saat kosong: riwayat + grid genre warna-warni (setiap genre punya pigment sendiri; fungsinya pengenal kategori) → saat mengetik: hasil dikelompokkan Lagu / Artis / Album.

**Library:** judul "Koleksimu", chips filter, kartu besar "Liked Songs" (pink + hati), daftar playlist, tombol mengambang "+ Playlist" (satu-satunya `--shadow-lg`).

**Login / Welcome:** poster besar berisi kolase cover yang miring, nama Poptune, tagline "Turn it up. Make it pop.", tombol "Lanjut dengan Google", "Masuk dengan email", dan link teks "Coba tanpa akun".

## 5. Mobile-only

- Layout dikunci `max-width: 430px`. Di layar ≥ 768px, app ditampilkan di **bingkai HP** di tengah latar bertekstur, dengan catatan kecil "Paling nyaman dibuka di HP" + QR code.
- `viewport-fit=cover`, padding `env(safe-area-inset-*)`, `100dvh`, `-webkit-tap-highlight-color: transparent`, input 16px (supaya tidak zoom), `overscroll-behavior: contain` di sheet. Detail lengkap mengikuti skill `mobile-native`.

## 6. Pemetaan ke materi IMK (untuk presentasi)

| Prinsip (materi) | Penerapan di Poptune |
|---|---|
| **Alignment** (IMK5) | Grid 4 kolom, semua konten rata kiri pada margin 20px, durasi rata kanan dengan angka tabular. |
| **Proximity** (IMK5, Gestalt IMK3) | Judul + artis dirapatkan (4px), jarak antar-section 32px. Kontrol player dikelompokkan terpisah dari info lagu. |
| **Metaphor** (IMK5) | Ikon play/pause/skip mengikuti pemutar fisik. Kartu album seperti karya yang ditempel di dinding galeri. Pigment = cat. |
| **Clarity / Whitespace** (IMK5) | Satu fokus per layar, spacing longgar, maksimal 4 tingkat hierarki tipografi. |
| **Contrast** (IMK5, IMK3) | Tinta hitam di atas krem (kontras > 15:1). Aksi utama dibedakan lewat ukuran, warna, dan shadow terbesar. |
| **Consistency** (IMK5, IMK4) | Semua token dari satu file `tokens.css`. TrackRow, tombol, dan ikon identik di semua layar. |
| **Tipografi** (IMK5) | Pasangan display + body + mono, hierarki ukuran/ketebalan jelas, ukuran body ≥ 15px. |
| **Warna fungsional** (IMK5) | Tabel warna di atas, setiap aksen punya satu arti. |
| **Ikon berlabel** (IMK5) | Bottom nav dan aksi sheet selalu ikon + teks. |
| **Jangan hanya warna** (IMK3, IMK7) | Status = warna + bentuk/ikon. |
| **Target sentuh / fat finger** (IMK3, IMK7) | Minimal 44px, jarak antar-tombol ≥ 8px. |
| **Feedback** (IMK3, IMK4) | Tombol turun saat ditekan, toast, equalizer lagu aktif, skeleton loading. |
| **Error prevention & recovery** (IMK4, IMK7) | Konfirmasi hapus playlist + Undo, validasi nama playlist, pesan error yang menjelaskan cara memperbaiki. |
| **Visibility** (IMK4) | Mini player selalu terlihat, sehingga status pemutaran tidak pernah tersembunyi. |
| **Graphic design & navigation website** (M13) | Bottom nav konsisten, pencarian selalu satu ketukan, gambar memakai `alt`. |
