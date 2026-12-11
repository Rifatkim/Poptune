<div align="center">
  <img src="./public/icons/poptune-icon.svg" alt="Poptune Logo" width="96" height="96" />

  <h1>Poptune</h1>
  <p><strong>Turn it up. Make it pop.</strong></p>

  <p>
    Pemutar musik <em>mobile-first</em> bergaya <strong>Neo-Brutalism</strong> yang mengambil warna langsung dari setiap <em>cover album</em>.<br />
    Tegas, kontras tinggi, dan dibuat khusus biar nyaman di genggaman HP.
  </p>

  <p>
    <a href="https://www.poptune.web.id">
      <img src="https://img.shields.io/badge/LIVE_APP-poptune.web.id-FFD23F?style=for-the-badge&labelColor=121212&logoColor=121212" alt="Live App" />
    </a>
    <img src="https://img.shields.io/badge/NEXT.JS_15-APP_ROUTER-121212?style=for-the-badge&labelColor=FFF4E2&logo=nextdotjs&logoColor=121212" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/STYLE-NEO_BRUTALISM-FF5C8A?style=for-the-badge&labelColor=121212" alt="Neo Brutalism" />
    <img src="https://img.shields.io/badge/SUPABASE-AUTH_%2B_DB-2BB673?style=for-the-badge&labelColor=121212&logo=supabase&logoColor=white" alt="Supabase" />
  </p>
</div>

---

## Kenapa Poptune?

Kebanyakan web musik tampil serba gelap dan terasa seperti kloning satu sama lain. **Poptune** membalik pendekatan itu dengan kertas hangat `#FFF4E2`, garis tegas `#121212`, bayangan solid tanpa blur, dan warna fungsional yang berubah mengikuti musik yang sedang kamu putar.

> **Buka langsung di HP atau browser:** **[www.poptune.web.id](https://www.poptune.web.id)**  
> *(Jika dibuka di layar desktop, Poptune otomatis tampil rapi di dalam bingkai ponsel `430px` di tengah layar.)*

---

## Fitur Utama

- **Adaptive Pop-Art Pigment**  
  Latar *Now Playing*, *MiniPlayer*, halaman Artis, dan halaman Album otomatis mengekstrak warna dominan dari *cover art* memakai `fast-average-color`.
- **Floating Pill Navbar & MiniPlayer**  
  Navigasi kapsul mengambang di bawah layar lengkap dengan *highlight* instan saat disentuh, *gesture swipe* kanan/kiri untuk ganti lagu di *MiniPlayer*, dan otomatis menghilang saat layar penuh *Now Playing* dibuka.
- **Eksplorasi Musik Real-Time**  
  Chart **Top Indonesia**, **Top Global**, daftar **Genre** penuh warna, *Terakhir diputar*, serta pencarian lagu, artis, dan album sekaligus (*debounce* `300 ms` lewat satu endpoint paralel `/api/deezer/search/all`) dengan cuplikan audio 30 detik dari **Deezer Public API**.
- **Koleksi Lengkap & Undo-Safe**  
  Sukai lagu (*optimistic update*), buat *playlist* dengan pilihan warna kustom, **Ikuti Artis** dengan pratinjau langsung di halaman Profil, dan perlindungan **5 detik Urungkan (Undo)** sebelum *playlist* benar-benar terhapus.
- **Autentikasi Fleksibel + Mode Tamu**  
  Masuk pakai **Email & Kata Sandi**, **Google OAuth** (lengkap dengan *onboarding* pilih nama tampilan untuk pendaftar pertama kali), atau jelajahi dulu lewat **Mode Tamu** — pengguna tamu bebas memutar, mencari, dan membuka *Library*, dengan *pop-up* ajakan masuk muncul saat menyentuh fitur khusus akun.
- **Personalisasi Profil & Aksesibilitas**  
  Unggah foto profil (otomatis dikompres persegi `256×256` ke Supabase Storage), **Tema Gelap** kontras tinggi, saklar **Kurangi Animasi** (`prefers-reduced-motion`), serta target sentuh minimal `44×44 px`.

---

## Tech Stack

| Lapisan | Teknologi |
|---|---|
| **Framework** | Next.js 15 (App Router + Turbopack), React 19, TypeScript |
| **Styling & Motion** | Tailwind CSS v4, Custom CSS Tokens, Motion |
| **UI & Ikon** | Radix UI (`Dialog`, `Slider`), Phosphor Icons |
| **State & Data** | Zustand, TanStack Query v5 |
| **Audio & Warna** | HTML5 Audio Controller, `fast-average-color` |
| **Backend & Auth** | Supabase (Auth, Postgres + RLS, Storage), Deezer Public API Proxy |
| **Testing** | Vitest, Testing Library, Playwright (Mobile & Desktop Frame E2E) |

---

## Jalankan di Lokal

### 1. Clone & Install
```bash
git clone https://github.com/Rifatkim/Poptune.git
cd Poptune
npm install
```

### 2. Atur Environment Variable
Salin `.env.example` menjadi `.env.local`, lalu isi URL dan Anon Key proyek Supabase milikmu:
```bash
cp .env.example .env.local
```
```env
NEXT_PUBLIC_SUPABASE_URL=https://zkvwqlncokcprnsbdkzb.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```
*(Jika dikosongkan, aplikasi tetap bisa dijalankan dalam Mode Tamu.)*

### 3. Jalankan Server Development
```bash
npm run dev
```
Buka `http://localhost:3000` di browser atau lewat IP lokal untuk mencoba langsung di HP.

---

## Pengujian & Kualitas Kode

```bash
# Lint
npm run lint

# Unit & Component Tests (Vitest)
npm test

# Production Build
npm run build

# End-to-End Tests (Playwright: Mobile Chrome + Desktop Frame)
npm run test:e2e
```

---

<div align="center">
  <sub>Dibuat dengan disiplin visual Neo-Brutalism untuk tugas Interaksi Manusia dan Komputer (IMK).</sub>
</div>
