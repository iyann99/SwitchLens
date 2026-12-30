# PLAN — SwitchLens

Rencana pengembangan, diurutkan dari yang paling dekat. Item selesai
dipindah ringkasannya ke `docs/PROGRESS.md`.

## Jangka pendek

- Hapus sisa UI API Key dari halaman utama dan jalur token di frontend,
  karena fitur itu sudah deprecated.
- Perbaiki judul hasil Media Resolver yang kadang bocor sebagai teks
  meta og:image, bukan judul postingan yang rapi.
- Kurangi kartu gambar gagal muat ("NO IMAGE AVAILABLE") dari sebagian
  sumber, misalnya dengan penanda yang lebih rapi atau penyaringan.

## Jangka menengah

- Streaming respons Smart Search AI (SSE) supaya jawaban tampil bertahap,
  tidak menunggu semua sumber selesai.
- Pindahkan refresh token ke cookie HttpOnly; perlu rilis frontend dan
  backend bersamaan agar sesi login tidak putus.
- Cache hasil pencarian per kata kunci di backend untuk mempercepat
  pencarian berulang.

## Jangka panjang

- Relevansi pencarian yang lebih canggih, terutama kata kunci ambigu
  lintas bahasa.
- Pantau sumber media baru yang lisensinya jelas untuk ditambah ke
  mode standar atau Advanced Search.

## Prinsip

- Keamanan dan sesi pengguna tidak boleh rusak demi fitur baru.
- Perubahan yang menggerakkan frontend dan backend bersamaan dirilis
  sebagai satu paket teruji, bukan sepihak.
- Dokumentasi diperbarui bersama perubahan perilaku, bukan menyusul.
