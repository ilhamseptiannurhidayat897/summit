# Analisis Awal Proyek SUMMIT

Tanggal pemeriksaan: 13 Desember 2026

## Ringkasan
Workspace saat ini adalah bahan awal desain, belum merupakan aplikasi yang bisa dijalankan. Tidak ada kode aplikasi, konfigurasi package manager, migrasi SQL, konfigurasi Supabase, atau test suite. Karena itu, kondisi database belum dapat dinilai selain menyatakan bahwa file skema belum ditemukan.

## Inventaris
- `README.md.txt`: kosong.
- `assets/`: kosong; belum ada aset lokal.
- `docs/`: sebelumnya kosong.
- `design-reference/stitch_summit_hiking_companion_app/`: referensi desain Google Stitch.
- `summit_design_system.md`: referensi desain lama. Design system terbaru ada di `design-reference/stitch_summit_hiking_companion_app/summit_design_system.md` dengan gaya Dark Outdoor Adventure, tipografi Plus Jakarta Sans dan Inter, aturan mobile-first, dan komponen.
- 13 mockup HTML: Beranda, Cuaca Gunung, Daftar dengan Undangan, GPX/Peta Pendakian, Gunung Ciremai (detail), Jelajah, Jurnal Pendakian, Masuk, Pengenalan & Izin, Profil & Pengaturan, Rencana Pendakian, Selamat Datang, Status Persetujuan.
- Mockup menggunakan Tailwind CDN, Google Fonts, Material Symbols, serta gambar eksternal Googleusercontent. File-file itu referensi visual statis/prototipe; bukan implementasi production dan sumber gambar masih bergantung jaringan.

## Cakupan desain dan yang belum tampak
Mockup meliputi alur onboarding/auth, persetujuan, beranda, penjelajahan/detail gunung, cuaca, rencana, GPX/peta, jurnal, dan profil. Brief juga membutuhkan kontrol admin (data gunung/jalur, anggota, undangan, persetujuan, GPX resmi, pengumuman), tetapi belum ada layar admin yang teridentifikasi. Forgot password tampak sebagai bagian dari layar masuk, bukan halaman tersendiri. Desain saja belum membuktikan alur backend atau perilaku responsif telah diuji.

## Konflik referensi yang perlu dijaga
Design system Stitch menyebut peta luring, status peta terunduh, dan contoh label “Unduh Peta Luring”. Brief produk utama dengan tegas melarang unduh peta offline dan penyimpanan tile offline. Implementasi harus mengikuti brief utama: anggota mengunggah GPX sendiri untuk divisualisasikan pada peta online; jangan menambah fitur offline. Design system perlu direvisi agar tidak menyampaikan perilaku produk yang dilarang.

## Rekomendasi teknologi (usulan untuk disetujui)
- **Web:** Next.js App Router + TypeScript, dengan komponen React. Cocok untuk aplikasi responsif dengan route/layout yang terstruktur dan opsi rendering server untuk area terlindungi. Gunakan Tailwind CSS secara lokal (bukan CDN) agar token Stitch dapat dikendalikan dan build konsisten.
- **Backend:** Supabase Auth, PostgreSQL, Storage, dan RLS. Gunakan paket Supabase SSR yang sesuai untuk sesi Next.js; operasi administratif sensitif berada di server dan memakai kredensial server hanya pada lingkungan server.
- **Validasi:** Zod untuk validasi bentuk input bersama server/UI seperlunya; validasi otorisasi tetap wajib di server dan RLS.
- **Peta/GPX:** pustaka peta berbasis web yang mendukung GeoJSON/track GPX; pilihan provider dan lisensi tile ditetapkan sebelum implementasi. Parsing GPX tervalidasi, batas ukuran file dan jumlah titik ditetapkan sebelum rilis.
- **Kesiapan mobile:** tempatkan aturan domain dan kontrak data di modul terpisah dari komponen web; desain Supabase/RLS sebagai batas layanan. Aplikasi mobile kelak bisa dibuat terpisah dengan Expo/React Native dan TypeScript, memakai model domain yang sama. Jangan menambahkan monorepo atau aplikasi mobile sebelum kebutuhan membenarkannya.

Rekomendasi ini belum keputusan final. Belum ada baseline teknologi di repo, sehingga pilihan dapat disepakati sebelum scaffold dibuat.

## Rancangan arsitektur usulan

```text
src/
  app/                  # Route, layout, halaman Next.js
  components/           # Komponen UI bersama
  features/             # Fitur per domain: auth, mountains, plans, gpx, journals, admin
  domain/               # Tipe dan aturan bisnis bebas dari UI
  lib/
    supabase/            # Klien browser/server dan helper sesi
    validation/          # Skema validasi input
    weather/             # Adaptor sumber cuaca dan metadata sumber/waktu
  styles/                # Token dan gaya global
supabase/
  migrations/            # SQL berversi
  seed.sql               # Data pengembangan nonrahasia, jika diperlukan
  config.toml            # Konfigurasi lokal Supabase, jika dipakai
public/                  # Aset statis yang memang boleh dipublikasikan
 docs/
```

Struktur ini adalah rancangan, bukan file aplikasi yang telah dibuat. Batas penting: route/UI → layanan fitur/domain → adaptor data Supabase atau penyedia eksternal. Pemeriksaan peran pada UI hanya untuk pengalaman pengguna; izin nyata ditegakkan oleh RLS dan sisi server.

## Hal yang perlu dipastikan saat tahap database
Belum ada SQL/schema untuk diperiksa. Sebelum fitur pertama yang bergantung data, rancang dan tinjau tabel relasional, relasi, status persetujuan, invitation code (penyimpanan aman dan sekali pakai/masa berlaku sesuai keputusan), peran admin, keanggotaan rencana, kode bergabung, kepemilikan GPX/jurnal, serta policy RLS dan bucket Storage. Perubahan skema disertai migrasi dan penjelasan sebelum diterapkan.

