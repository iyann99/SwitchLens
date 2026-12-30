# PRD — SwitchLens

## Ringkasan

- Nama project: **SwitchLens**
- Masalah: mencari foto dan video berarti membuka banyak situs satu per satu,
  masing-masing dengan pencarian dan lisensi sendiri.
- Solusi: satu kolom cari, hasil datang dari banyak platform sekaligus dalam
  satu galeri, lengkap dengan label sumbernya.
- Pengguna: kreator, desainer, dan siapa pun yang butuh aset visual cepat.
- Live: https://switchlens.my.id

## Fitur utama

- Pencarian foto dan video multi-sumber, digabung round-robin.
- Mode standar: Pexels, Pixabay, Unsplash, Wikimedia Commons, NASA,
  Openverse.
- Advanced Search (login + persetujuan eksplisit): Pinterest, Bing Image,
  Pixiv, Wallhaven, Danbooru, YouTube, Bilibili. Total 13 platform.
- Filter sumber (Provider Filter): sembunyikan sumber tertentu tanpa
  memuat ulang halaman.
- Smart Search AI: jelaskan gambar yang dicari dengan bahasa alami,
  hasil tampil di bawah respons; riwayat percakapan tersimpan per akun.
- Media Resolver: tempel tautan postingan (Pinterest, X, Pixiv, Bilibili,
  Instagram beta), pratinjau dan unduh media aslinya. Khusus pengguna login.
- Akun dan koleksi favorit tersinkron lewat Supabase.
- Riwayat pencarian lokal dengan export/import JSON.
- PWA: bisa dipasang ke home screen, offline-first dasar.

## Di luar cakupan

- API Key pribadi pengguna: sudah deprecated, bukan fitur aktif.
- Menghasilkan gambar dengan AI: Smart Search AI hanya menerjemahkan
  permintaan menjadi kata kunci pencarian.
- Menjamin semua hasil relevan: kualitas hasil mengikuti sumbernya.

## Kriteria berhasil

- Pencarian menampilkan hasil dari beberapa sumber dalam satu halaman.
- Satu sumber yang lambat atau gagal tidak menahan seluruh hasil.
- Pengguna login bisa menyimpan favorit dan memakainya di perangkat lain.
- Tidak ada rahasia atau kunci API yang terekspos ke klien.
