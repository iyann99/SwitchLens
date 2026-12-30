# AGENTS.md — SwitchLens

Petunjuk utama untuk agen AI dan kontributor yang bekerja di repositori ini.
Baca file ini dulu, lalu dokumen di folder `docs/`.

## Tentang proyek

- Nama project: **SwitchLens**
- Platform penjelajah media multi-sumber: cari foto dan video dari banyak
  platform sekaligus dalam satu galeri terpadu.
- Live di https://switchlens.my.id
- Repo ini hanya berisi **frontend**. Backend (Cloudflare Worker) dikelola
  privat dan tidak open-source; jangan mengarang isi backend dari repo ini.

## Dokumen wajib dibaca

- `docs/PRD.md` — kebutuhan produk dan fitur
- `docs/ARCHITECTURE.md` — arsitektur dan teknologi
- `docs/PLAN.md` — rencana pengembangan
- `docs/PROGRESS.md` — status dan riwayat pengerjaan

## Teknologi

- Frontend: Vanilla JavaScript (ES6+), HTML5, CSS3. Tanpa framework,
  tanpa build step.
- Hosting frontend: Vercel (static hosting), deploy otomatis dari `main`.
- Autentikasi dan koleksi favorit: Supabase (Auth + PostgreSQL).
- Backend: Cloudflare Worker (privat) untuk pencarian, Smart Search AI,
  dan Media Resolver.
- Smart Search AI: Gemini sebagai model utama, GPT-4o-mini sebagai fallback,
  diproses di sisi server.

## Aturan kerja

- Jangan menambah framework, bundler, atau dependensi build tanpa izin pemilik.
- Halaman adalah file HTML terpisah di root (`index.html`, `home.html`,
  `ai-search.html`, `favorites.html`, `resolve.html`, `login.html`,
  `register.html`, `guide.html`); logika per halaman ada di folder `js/`.
- Perhatikan urutan `<script>`: `js/config.js` dan `js/auth.js` harus dimuat
  sebelum script halaman yang memakainya.
- Semua data dari provider adalah data tidak tepercaya: escape sebelum
  masuk `innerHTML`, validasi URL media hanya `http:`/`https:`.
- Rahasia dan kunci API hanya di sisi server. Jangan pernah menulis secret,
  token, atau kunci asli ke repo ini.
- Fitur API Key pribadi pengguna sudah **deprecated**: jangan dipakai,
  jangan ditampilkan sebagai fitur aktif, dan jangan dikembangkan lagi.
- Advanced Search hanya aktif setelah login dan persetujuan eksplisit
  pengguna. Wallhaven dan Danbooru hanya konten aman.
- Naikkan versi cache di `sw.js` setiap mengubah aset yang di-cache.
- Jaga header keamanan di `vercel.json` (CSP, HSTS, dan kawan-kawan);
  jangan melonggarkannya untuk memperbaiki bug.
- Permintaan jaringan harus punya batas waktu dan keadaan gagal yang jelas,
  bukan loading tanpa batas.

## Verifikasi sebelum selesai

- Buka halaman yang diubah di browser dan uji alur utamanya, bukan hanya
  membaca kode.
- Uji minimal: pencarian foto, pencarian video, filter sumber, login,
  favorit, Smart Search AI, dan Media Resolver bila tersentuh perubahan.
- Periksa konsol browser: tidak boleh ada error baru.
- Perbarui `docs/PROGRESS.md` dan changelog `README.md` bila perilaku
  pengguna berubah.

## Git

- Branch utama: `main`. Push ke `main` langsung ter-deploy ke produksi,
  jadi pastikan perubahan sudah terverifikasi sebelum push.
- Pesan commit singkat dan jelas, misalnya
  `Patch: frontend security hardening and SEO cleanup`.
- Jangan force-push dan jangan menimpa riwayat tanpa izin pemilik.
