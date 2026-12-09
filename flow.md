# Flow — Poptune

## 1. Peta layar (sitemap)

```mermaid
flowchart TD
    W["Welcome"] --> L["Login (Google / Email)"]
    W --> G["Mode Tamu"]
    L --> H
    G --> H
    subgraph App["App (bottom nav + mini player)"]
        H["Home"]
        S["Search"]
        LB["Library"]
        P["Profile"]
    end
    H --> AL["Detail Album"]
    H --> AR["Detail Artis"]
    S --> AL
    S --> AR
    LB --> PL["Detail Playlist"]
    LB --> LK["Liked Songs"]
    AR --> AL
    MP["Mini Player"] --> NP["Now Playing"]
    NP --> Q["Antrean"]
    NP --> SH["Sheet Aksi Lagu"]
    SH --> ATP["Tambah ke Playlist"]
```

## 2. Autentikasi

```mermaid
flowchart TD
    A["Buka app"] --> B{"Sesi ada?"}
    B -- Ya --> H["Home"]
    B -- Tidak --> W["Welcome"]
    W --> C{"Pilih cara masuk"}
    C -- Google --> OG["OAuth Google via Supabase"] --> CB["/auth/callback"] --> H
    C -- Email --> F["Form email + password"] --> V{"Valid?"}
    V -- Tidak --> E["Pesan error di bawah field + tetap isi field"] --> F
    V -- Ya --> H
    C -- Tamu --> T["Data di localStorage"] --> H
    H -. "Tamu menekan Like / buat playlist" .-> N["Sheet: 'Masuk untuk menyimpan selamanya' (bisa lewati)"]
```

## 3. Cari lalu putar lagu (alur utama)

```mermaid
sequenceDiagram
    actor U as Pengguna
    participant UI as Search
    participant API as /api/deezer
    participant DZ as Deezer
    participant PL as Player Store
    U->>UI: Ketik "hindia"
    UI->>UI: Debounce 300ms, tampilkan skeleton
    UI->>API: GET search?q=hindia
    API->>DZ: GET api.deezer.com/search
    DZ-->>API: JSON
    API-->>UI: Track[] ternormalisasi
    U->>UI: Tekan baris lagu
    UI->>PL: playTrack(track, queue = hasil pencarian)
    PL->>PL: audio.src = preview, play()
    PL-->>UI: Baris jadi kuning + equalizer, mini player muncul
    U->>UI: Tekan mini player
    UI-->>U: Now Playing (cover membesar, latar pigment)
```

## 4. Status pemutar

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Loading: pilih lagu
    Loading --> Playing: audio siap
    Loading --> Error: gagal / URL kedaluwarsa
    Error --> Loading: ambil ulang track/:id (1x otomatis)
    Error --> Idle: tetap gagal, toast "Lagu tidak bisa diputar"
    Playing --> Paused: tekan pause
    Paused --> Playing: tekan play
    Playing --> Loading: selesai (30 dtk) dan ada lagu berikutnya
    Playing --> Ended: selesai dan antrean habis (repeat off)
    Ended --> Playing: tekan play (ulang dari awal)
```

## 5. Like & tambah ke playlist

```mermaid
flowchart TD
    A["Tekan ♥"] --> B["Update optimistis: hati terisi pink + animasi pop"]
    B --> C{"Simpan ke Supabase berhasil?"}
    C -- Ya --> D["Selesai (tanpa toast, cukup feedback ikon)"]
    C -- Tidak --> E["Kembalikan ikon + toast error 'Coba lagi'"]

    F["Tekan ⋯ di lagu"] --> G["Sheet aksi"] --> H["Tambah ke playlist"]
    H --> I["Daftar playlist + '+ Playlist baru'"]
    I --> J{"Lagu sudah ada?"}
    J -- Ya --> K["Toast info 'Sudah ada di playlist ini'"]
    J -- Tidak --> L["Toast sukses 'Ditambahkan ke X' + Lihat"]
```

## 6. Hapus playlist (error prevention & recovery)

```mermaid
flowchart TD
    A["Tekan Hapus"] --> B["Dialog konfirmasi: nama playlist ditampilkan + tombol merah 'Hapus'"]
    B -- Batal --> X["Kembali"]
    B -- Hapus --> C["Playlist hilang dari list"] --> D["Toast 5 detik dengan 'Urungkan'"]
    D -- Urungkan --> E["Playlist dikembalikan"]
    D -- Timeout --> F["Hapus permanen di DB"]
```

## 7. State yang wajib ada di setiap layar data

| State | Tampilan |
|---|---|
| Loading | Skeleton dengan border putus-putus, mengikuti bentuk konten |
| Kosong | Ilustrasi garis + kalimat + 1 tombol (contoh: "Belum ada playlist. Buat yang pertama.") |
| Error jaringan | Kartu dengan ikon, penjelasan singkat, tombol "Coba lagi" |
| Offline | Banner tipis di atas: "Kamu sedang offline" |
