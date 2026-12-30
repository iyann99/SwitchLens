# PROGRESS — SwitchLens

Catatan status dan riwayat pengerjaan. Detail versi ada di changelog
`README.md`.

## Status saat ini

- Versi frontend: v5.0.2, live di https://switchlens.my.id
- 13 platform sumber media: 6 mode standar, 7 Advanced Search.
- Fitur aktif: pencarian foto/video, filter sumber, Smart Search AI,
  Media Resolver, akun dan favorit Supabase, riwayat pencarian, PWA.
- API Key pribadi pengguna: deprecated, tidak dikembangkan lagi.

## Riwayat ringkas

- v3.0 — Akun pengguna dan favorit berbasis cloud (Supabase).
- v3.5 — Integrasi Unsplash dan proxy download.
- v4.0 — Advanced Search, Provider Filter, perombakan UX.
- v4.5 — Smart Search AI dan integrasi Wikimedia Commons.
- v4.5.1 — Perbaikan bug dan patch keamanan (CodeQL, sesi, token).
- v5.0.2 — Sumber baru (Pixiv, Bilibili, Wallhaven, Danbooru, Openverse),
  Media Resolver, domain switchlens.my.id, stabilitas pencarian.
- 2026-12-27 — Patch pengerasan keamanan frontend dan perapihan SEO
  (commit `c959f10`), ter-deploy ke produksi.
- 2026-12-30 — Struktur dokumentasi ditambah: `AGENTS.md` dan folder
  `docs/` berisi PRD, ARCHITECTURE, PLAN, PROGRESS.

## Berikutnya

- Lihat `docs/PLAN.md`: penghapusan sisa UI API Key, perbaikan judul
  Media Resolver, streaming Smart Search AI, cookie HttpOnly.
