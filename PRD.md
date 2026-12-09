# PRD — Poptune

> *Turn it up. Make it pop.*

## 1. Ringkasan

Poptune adalah web app pemutar musik **khusus mobile** yang terinspirasi Spotify, dengan bahasa desain **neo-brutalism yang disiplin**. Ini proyek tugas mata kuliah IMK (Universitas Gunadarma). Penilaiannya menekankan **elemen visual** dan prinsip desain UI dari materi kuliah (IMK3, IMK5, IMK7, M13).

Pembedanya ada pada konsep "artsy": setiap lagu punya **palet warna** yang diambil dari cover albumnya. Palet itu mewarnai layar Now Playing dan kartu lagu, jadi setiap lagu terasa seperti satu karya visual.

## 2. Latar belakang & tujuan

| | |
|---|---|
| **Kenapa** | Tugas IMK menilai seberapa baik prinsip desain visual diterapkan pada UI yang benar-benar berjalan. |
| **Tujuan utama** | Menunjukkan penerapan 6 prinsip desain grafis UI (Alignment, Proximity, Metaphor, Clarity/Whitespace, Contrast, Consistency), tipografi, warna fungsional, ikon berlabel, feedback, dan pencegahan error, dalam app yang terasa *native* di HP. |
| **Ukuran sukses** | (1) Setiap elemen visual punya alasan yang bisa dijelaskan dengan istilah dari materi IMK. (2) Dosen bisa mencari lalu memutar lagu tanpa bingung. (3) App terasa seperti aplikasi terpasang, bukan website yang dikecilkan. |

## 3. Target pengguna

- **Utama:** mahasiswa/anak muda usia 18–25 yang mendengarkan musik di HP dan menyukai visual yang berani.
- **Penilai:** dosen IMK yang mencoba app di HP atau di DevTools mode mobile.

## 4. Goals / Non-goals / Anti-goals

**Goals**
- UI mobile (lebar 360–430px) yang dipoles: tipografi, warna, grid, ikon, motion, dan state (loading/empty/error).
- Memutar lagu sungguhan (cuplikan 30 detik dari Deezer).
- Login, lagu yang disukai, dan playlist buatan sendiri yang tersimpan.

**Non-goals**
- Tampilan desktop/tablet (desktop hanya menampilkan app di bingkai HP di tengah layar).
- Pemutaran lagu penuh, upload lagu, fitur sosial, podcast, lirik, rekomendasi berbasis AI.
- Monetisasi atau akun premium.

**Anti-goals** (gagal walaupun secara teknis berjalan)
- Neo-brutalism yang **berantakan**: terlalu banyak warna, padat, dan susah dibaca (melanggar *Clarity* dan *Readability*).
- Warna yang hanya jadi hiasan tanpa fungsi.
- Tampilan "AI slop" yang generik: gradien ungu, kartu kembar, copy klise.
- Target sentuh kecil atau gesture tersembunyi tanpa petunjuk.

## 5. Fitur

### P0 — Wajib
| # | Fitur | Keterangan |
|---|---|---|
| F1 | **Onboarding & Login** | Login dengan Google atau email+password, plus **mode tamu** ("Coba tanpa akun") supaya penilai bisa langsung mencoba. |
| F2 | **Home** | Sapaan sesuai waktu, "Terakhir diputar", chart Top Indonesia & Global (Deezer chart), dan genre. |
| F3 | **Search** | Cari lagu, artis, dan album dengan debounce. Ada riwayat pencarian, grid genre saat kosong, dan state "tidak ditemukan". |
| F4 | **Player** | Mini player menempel di atas bottom nav, Now Playing layar penuh: play/pause, next/prev, seek, shuffle, repeat, like, dan antrean (queue). Latar diwarnai palet cover. |
| F5 | **Like** | Tombol hati di semua tempat lagu muncul, tersimpan di playlist otomatis "Liked Songs". |
| F6 | **Library** | Daftar playlist, Liked Songs, filter chip (Playlist / Artis / Album). |
| F7 | **Detail Album / Artis / Playlist** | Header dengan cover besar, daftar lagu, dan tombol putar besar. |
| F8 | **Buat & kelola playlist** | Buat, ganti nama, tambah/hapus lagu, dan hapus playlist (dengan konfirmasi + undo). |

### P1 — Kalau waktu cukup
- Halaman Profil & Pengaturan (tema terang/gelap, kurangi animasi).
- Pilih warna/"pigment" sendiri untuk cover playlist (fitur artsy).
- Gesture swipe di mini player (next/prev) dengan petunjuk visual.
- PWA: bisa "Add to Home Screen".

## 6. Kebutuhan non-fungsional

- **Performa:** LCP < 2,5 detik di 4G; gambar lewat `next/image`; skeleton saat memuat.
- **Aksesibilitas:** kontras teks ≥ 4.5:1, target sentuh ≥ 44×44px, focus ring terlihat, `prefers-reduced-motion` dihormati, ikon selalu punya label atau `aria-label`, informasi tidak hanya disampaikan lewat warna.
- **Native feel:** safe-area iPhone, tidak ada zoom saat input fokus, tidak ada tap highlight biru, viewport `100dvh`.
- **Keamanan:** Row Level Security di Supabase, tidak ada secret di client.

## 7. Batasan

- Deezer hanya memberi **cuplikan 30 detik**, dan URL preview-nya bisa kedaluwarsa. Yang disimpan adalah **ID lagu**, lalu URL diambil ulang saat diputar.
- Deezer tidak mengizinkan request langsung dari browser (CORS), jadi semua request lewat Route Handler Next.js.
- Semua layanan harus tier gratis.

## 8. Nama

**Poptune** = *pop art* + *tune*. Neo-brutalism berakar pada estetika pop art: warna datar yang berani, garis hitam tebal, dan bayangan keras. Konsep "setiap lagu punya warna" (pigment dari cover) tetap dipakai, karena warna blok yang mencolok adalah ciri khas pop art.

Tagline: *Turn it up. Make it pop.*
