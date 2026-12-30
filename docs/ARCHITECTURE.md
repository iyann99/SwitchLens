# ARCHITECTURE — SwitchLens

## Gambaran umum

- Repo ini: frontend statis saja. Backend privat, tidak open-source.
- Frontend: Vanilla JavaScript (ES6+), HTML5, CSS3, tanpa framework dan
  tanpa build step.
- Hosting: Vercel, deploy otomatis dari branch `main`.
- Domain produksi: switchlens.my.id.

## Komponen

- Halaman di root: `index.html` (landing), `home.html` (galeri),
  `ai-search.html` (Smart Search AI), `favorites.html` (koleksi),
  `resolve.html` (Media Resolver), `login.html`, `register.html`,
  `guide.html`.
- Logika di `js/`: `main.js` dan `video.js` (galeri), `ai-search.js`,
  `resolve.js`, `favorites.js`, `auth.js` (sesi), `config.js`
  (konfigurasi umum), `provider-filter.js`, `search-history.js`,
  `turnstile.js` (verifikasi keamanan), `register-sw.js`.
- `api/relay.js`: relay berallowlist dengan secret dan batas ukuran.
- `sw.js`: service worker PWA; versi cache dinaikkan tiap aset berubah.
- `vercel.json`: header keamanan (CSP tanpa unsafe-inline, HSTS, dll).

## Layanan eksternal

- Supabase: autentikasi (JWT) dan PostgreSQL untuk favorit serta riwayat
  percakapan AI.
- Cloudflare Worker (backend privat): pencarian multi-sumber paralel dengan
  batas waktu per sumber dan hasil parsial, Smart Search AI, Media Resolver.
- AI: Gemini model utama, GPT-4o-mini fallback, kunci hanya di server.
- Sumber media: 13 platform, 6 mode standar dan 7 Advanced Search
  (lihat `docs/PRD.md`).

## Alur data

- Pencarian: frontend meminta ke Worker, Worker menghubungi sumber secara
  paralel, hasil digabung round-robin dan diberi label sumber.
- Login: Supabase Auth menerbitkan JWT, diverifikasi ulang server pada
  permintaan sensitif (favorit, Advanced Search, AI, Resolver).
- Media Resolver: hanya host provider yang dikenal, hanya https, tautan
  hasil bertanda tangan dan berumur terbatas.

## Keamanan

- Data provider tidak tepercaya: escape sebelum `innerHTML`, URL media
  divalidasi protokolnya.
- Rahasia hanya di server; klien tidak memegang kunci provider.
- Advanced Search opt-in dengan disclaimer; Wallhaven dan Danbooru
  hanya konten aman.
- Setiap permintaan jaringan punya batas waktu dan pesan gagal yang jelas.
