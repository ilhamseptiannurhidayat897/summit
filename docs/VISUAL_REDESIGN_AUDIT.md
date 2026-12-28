# Audit dan implementasi visual SUMMIT

Tanggal pembaruan: 15 Desember 2026

## Arah visual yang disetujui

Referensi utama adalah 14 layar Stitch dan `summit_design_system.md`. Arahan pemilik terbaru menetapkan Near-Black Outdoor Premium: modern, tenang, natural, tidak neon, dengan foto gunung sebagai bidang visual ketika cover resmi tersedia. Gunakan Plus Jakarta Sans untuk judul, Inter untuk isi, border tipis, radius 14–18 px, jarak responsif, serta navigasi header di desktop dan navigasi bawah di layar kecil.

Token CSS yang berlaku berada di `src/app/globals.css`: background `#0B0D0C` / `#111613`, surface `#171D19` / `#202923`, aksen `#477B5B`, `#568C69`, `#83A98C`, teks `#E8ECE8` / `#A0AAA2` / `#737F76`, border `#303A33`, warning `#D6A45F`, dan error `#C87575`.

## Perbandingan dan tindak lanjut

| Area | Sebelum | Implementasi saat ini |
|---|---|---|
| Beranda anggota | Panel ringkasan dan kartu gunung terasa sama berat; cover fallback menyerupai foto | Hierarki editorial, panel pendakian dominan, cuaca lebih ringkas, akses cepat responsif, katalog tetap memakai Supabase; fallback diberi label ilustrasi |
| Jelajah | Kartu katalog sederhana dan elevasi yang belum ada kurang jelas | Kartu visual lebih besar, pencarian/filter tetap berjalan, lokasi dinamis, elevasi yang belum terverifikasi ditandai jelas |
| Detail gunung | Judul, wilayah, dan cover terpisah sehingga komposisi lemah | Identitas gunung dan wilayah berada di atas cover; fakta, deskripsi, jalur, dan sumber tetap berasal dari Supabase |
| Warna dan tipografi | Komponen menggunakan palet dan ukuran yang belum konsisten | Token near-black, judul editorial, metadata kontras, permukaan tonal, border halus, serta tombol aksen hijau terkendali |
| Navigasi/responsif | Shell header desktop dan tab bawah mobile sudah tersedia | Pola shell dipertahankan, grid berubah sesuai lebar, konten dan kontrol katalog ditata ulang untuk layar kecil |

## Data dan keamanan Supabase

Sebelum seed, struktur `mountains`, `mountain_sources`, dan `hiking_routes`, enum `mountain_status`, constraint, foreign key, dan status RLS diperiksa melalui SQL Editor. RLS aktif. Policy yang sudah ada juga diperiksa; policy baca untuk gunung, sumber, dan jalur terpublikasi bagi anggota tersedia. Proposal policy baca tidak dijalankan karena kebijakan yang diperlukan sudah aktif. Tidak ada perubahan schema, RLS, atau policy.

Seed idempotent yang disetujui dijalankan pada project `summit_db` tanggal 15 Desember 2026. Enam entri yang diverifikasi setelah eksekusi:

| Gunung | Status | Elevasi | Sumber |
|---|---|---:|---:|
| Ciremai | published (record lama dipertahankan) | 3.078 mdpl | 2 |
| Gede | published | 2.958 mdpl | 1 |
| Pangrango | published | 3.019 mdpl | 1 |
| Cikuray | draft | belum ditetapkan | 2 |
| Papandayan | draft | belum ditetapkan | 2 |
| Galunggung | draft | belum ditetapkan | 2 |

Seed menambahkan sumber resmi yang tercatat pada `supabase/proposals/20261215_west_java_mountains.sql`. Record Ciremai yang sudah ada tidak ditimpa; karena itu nilai kabupaten yang ada sebelumnya tetap sama. Jalur resmi dan file GPX tidak dibuat. `cover_image_path` tetap kosong untuk semua data baru karena belum ada foto berlisensi/pemakaian yang disetujui; aplikasi menampilkan ilustrasi medan dan menamainya sebagai ilustrasi. Hanya record `published` yang terlihat di katalog anggota.

## Halaman yang disentuh

- `/anggota`: data gunung, rencana, dan cuaca tetap memakai status data yang sebenarnya; komposisi dan kartu diperbarui.
- `/jelajah`: katalog dinamis Supabase, kartu, lokasi, dan fallback elevasi diperjelas.
- `/gunung/[slug]`: informasi gunung dan sumber tetap dinamis, komposisi cover dan metadata diperbaiki.
- `/rencana`: kartu perjalanan, field, pemberitahuan, serta form memakai surface gelap yang lebih konsisten.
- `/peta` dan `/jurnal`: placeholder yang sudah ada memakai panel editorial Near-Black; tidak ada fitur baru atau klaim offline.
- `/profil`: kartu identitas dan daftar detail memakai hierarki serta separator yang lebih tenang.
- `/admin/anggota`, `/admin/gunung`, `/admin/gunung/[id]`: sidebar/workspace, formulir, daftar, dan kartu pengelolaan diselaraskan, termasuk perilaku navigation admin di layar kecil.
- Alur navigasi, role, form, sumber data, dan kemampuan tidak berubah. GPX tetap admin-only dan larangan peta offline tetap berlaku.

## Batasan dan pemeriksaan

Tidak ada foto gunung lokal atau cover resmi pada row yang ditampilkan. Sistem hanya menampilkan gambar HTTP(S) jika admin menyimpan URL pada `cover_image_path`; path storage tidak ditebak karena bucket belum dikonfirmasi. Mockup Stitch eksternal tidak dipakai sebagai aset produksi.

`npm run lint` dan `npm run build` lulus setelah implementasi (Next.js 16.5.1, TypeScript selesai). Halaman publik di viewport 390 × 844 px diperiksa; layout satu kolom dan tipografi/aksi muat di layar. `/anggota`, `/jelajah`, dan detail memerlukan sesi autentikasi lokal yang tidak tersedia pada tab uji, sehingga tampilan area anggota belum diverifikasi secara visual pada desktop/mobile. Kredensial yang terisi pada tab browser tidak digunakan.
