# SUMMIT — Project Plan

Status: redesign Near-Black Outdoor Premium diterapkan pada beranda anggota, jelajah, dan detail; seed katalog telah diverifikasi  
Tanggal pemeriksaan: 15 Desember 2026

## 1. Ringkasan eksekutif

Pemilik telah menyetujui Next.js App Router + TypeScript, Tailwind lokal, dan Supabase untuk memulai tahap fondasi. Scaffold Next.js, shell visual awal, helper client Supabase browser/server, login, serta pemulihan kata sandi tersedia. Alur daftar pemohon dan persetujuan admin kini disiapkan di aplikasi dan migrasi lokal; belum diterapkan ke project Supabase.

**Keputusan yang disetujui:** web responsive-first memakai Next.js App Router + TypeScript, Tailwind lokal, dan Supabase. Bila aplikasi Android/iOS disetujui di masa depan, buat klien mobile terpisah memakai Expo/React Native; bagikan tipe/aturan domain yang aman, bukan memaksakan semua komponen UI web menjadi komponen native. Rincian perbandingan dan batas integrasi ada di [TECHNICAL_DECISIONS.md](TECHNICAL_DECISIONS.md).

Tahap ini membuat fondasi frontend dan memasang dependency. Tidak ada fitur bisnis/auth yang dibuat, database yang diubah, atau file desain sumber yang diedit.

## 2. Pemeriksaan workspace

### File dan folder yang ditemukan
- `AGENTS.md`: instruksi permanen proyek; telah dibaca seluruhnya dan menjadi batas keputusan produk serta keamanan.
- `README.md`: panduan singkat menjalankan fondasi aplikasi. `README.md.txt` lama tetap kosong.
- `assets/`: kosong.
- `docs/project-analysis.md` dan `docs/architecture-roadmap.md`: dokumentasi analisis terdahulu. Analisis terdahulu menyebut referensi Stitch di subfolder; inventaris pada 14 Desember menemukan file desain langsung di `design-reference/`. Gunakan inventaris dokumen ini sebagai catatan terbaru.
- `design-reference/stitch_summit_hiking_companion_app/`: 14 ekspor layar HTML dan satu design system Dark Outdoor Adventure; sumber ini tetap tidak berubah.
- `package.json` / `package-lock.json`: scaffold Next.js, TypeScript, Tailwind, dan Supabase JS/SSR.
- `src/app/`: halaman dan token Dark Outdoor Adventure. `src/lib/supabase/`: helper client browser/server dan pembaca environment.
- `.env.local`: konfigurasi lokal dengan URL project dan publishable key; diabaikan Git. `.env.example`: placeholder tanpa key project.
- Belum ditemukan migrasi SQL, `supabase/config.toml`, atau test sebelum fitur persetujuan disiapkan. Pemilik memberikan hasil inspeksi SQL read-only: `profiles` berisi `id`, `display_name`, `username`, `phone`, `location`, `bio`, `avatar_path`, dan waktu; `user_roles` berisi `user_id`, `role app_role`, `created_at`; `invitations` berisi hash kode, pembuat, masa berlaku, batas/pemakaian, pencabutan, dan waktu. Enum `app_role` memiliki `admin` dan `member`.
- Definisi `public.handle_new_user()` yang dibagikan membuat profil sekaligus otomatis memberi setiap akun baru role `member`. Ini berarti status menunggu persetujuan belum ada pada model database saat ini. Hasil inspeksi `pg_policies` tidak berisi baris untuk tabel-tabel tersebut. Pendaftaran Supabase publik sebelumnya teramati aktif (`disable_signup=false`). Migrasi persetujuan lokal telah disiapkan; tidak ada perubahan yang dikirim atau diterapkan ke Supabase. Pemeriksaan schema REST dan query data dari workspace terhalang sandbox jaringan; secret yang dibagikan tidak digunakan.
- Pemilik juga memberikan kolom `mountains`, `mountain_sources`, dan `hiking_routes`; RLS aktif pada ketiga tabel, tetapi hasil `pg_policies` kosong. UI katalog/detail sudah mengambil field dari skema tersebut dengan sesi pengguna. Policy baca belum tersedia, sehingga data belum dapat tampil sampai aturan status terverifikasi disusun dan disetujui.

Folder `.agents`, `.codex`, dan `.aws` tidak ditemukan. Repo Git tersedia; saat pemeriksaan, file proyek tampil sebagai untracked (`??`) pada `git status`, jadi belum ada baseline commit yang terdeteksi untuk dibandingkan.

### Isi referensi Stitch

Mockup berupa halaman HTML dengan Tailwind CDN, Google Fonts, Material Symbols, dan gambar dari URL eksternal Googleusercontent. Jadi referensi UI mengandalkan koneksi eksternal dan belum merupakan komponen aplikasi siap produksi. `assets/` kosong; dokumen design system merujuk sticker sheet `components/` yang tidak ada di workspace.

Design system baru memuat Dark Outdoor Adventure: Deep Forest `#101713`, Pine Shadow `#151E18`, Moss Slate `#19231D`, Canopy Elevated `#24342A`, Primary Green `#21B66F`, Soft Green `#8BCB9D`, Warm Amber `#E6A86B`, teks `#F0F3EF`/`#A3AEA5`, serta border `#2D3B31`; Plus Jakarta Sans untuk heading dan Inter untuk body. Gunakan ini sebagai acuan visual utama.

**Arahan visual terbaru pemilik (15 Desember 2026) memperbarui palet tersebut** menjadi Near-Black Outdoor Premium. Detail token dicatat pada [TECHNICAL_DECISIONS.md](TECHNICAL_DECISIONS.md). HTML Stitch tetap menjadi referensi layout dan komponen; data contoh dan foto ilustratif di dalam mockup tidak dijadikan informasi real-time atau foto resmi.

### Daftar layar yang tersedia

| Folder / mockup | Cakupan layar |
|---|---|
| `selamat_datang_summit` | Selamat datang / landing onboarding |
| `pengenalan_izin_summit` | Pengenalan dan izin |
| `masuk_summit` | Masuk; panel reset kata sandi ada di layar yang sama |
| `daftar_dengan_undangan_summit` | Pendaftaran menggunakan kode undangan |
| `status_persetujuan_summit` | Pendaftaran menunggu persetujuan admin |
| `beranda_summit` | Beranda/ringkasan |
| `dashboard_administrator_summit` | Ringkasan dashboard administrator |
| `jelajah_summit` | Jelajah dan pencarian gunung |
| `gunung_ciremai_summit` | Contoh halaman detail Gunung Ciremai, termasuk ringkasan jalur/informasi |
| `cuaca_gunung_summit` | Cuaca gunung |
| `gpx_peta_pendakian_summit` | Visualisasi GPX dan peta |
| `rencana_pendakian_summit` | Rencana pendakian |
| `jurnal_pendakian_summit` | Jurnal pendakian |
| `profil_pengaturan_summit` | Profil dan pengaturan |

### Halaman/alur yang belum tersedia sebagai layar tersendiri

Berdasarkan brief di `AGENTS.md` dan file desain yang ditemukan:
- Mockup dashboard admin tersedia, tetapi aplikasi belum punya route dashboard umum `/admin`; saat ini admin diarahkan ke halaman anggota.
- Layar terpisah untuk invitation code, role, GPX resmi, dan pengumuman belum ada; halaman admin anggota dan gunung/jalur sudah tersedia di aplikasi.
- Halaman detail jalur tersendiri (yang ada baru bagian jalur di halaman detail gunung).
- Alur bergabung ke rencana dengan kode unik, termasuk kondisi rencana penuh/tertutup dan kode tidak berlaku.
- Layar pengelolaan rencana oleh leader untuk menonaktifkan/mengganti kode dan mengelola peserta.
- Keadaan akses tertolak/akun dinonaktifkan, empty/error/loading yang konsisten, dan halaman 404.

Reset kata sandi sudah memiliki alur interaksi pada mockup Masuk, jadi tidak dikategorikan hilang, meski belum berupa route tersendiri. Ini adalah celah layar yang terlihat dari brief, bukan keputusan untuk menambah atau mengubah cakupan produk.

### Konflik desain yang wajib dibawa ke pemilik

`AGENTS.md` melarang unduh peta offline, penyimpanan tile offline, dan menu peta offline. Design system masih menyebut peta luring, status peta terunduh, dan aksi “Unduh Peta Luring”. Ikuti `AGENTS.md`: fitur peta menampilkan GPX yang diunggah anggota pada peta online. Dokumen ini tidak mengubah sumber Stitch; pembaruan design system menunggu persetujuan pemilik.

## 3. Evaluasi frontend

### Alternatif A — Next.js App Router (rekomendasi)

**Kelebihan**
- Fokus pada pengalaman web: struktur halaman/layout, routing, komponen React, dan pola rendering server/client cocok untuk shell responsif serta area anggota yang memakai sesi.
- Jalur Supabase SSR resmi tersedia untuk cookie session di server dan browser.
- CSS web biasa dan Tailwind memudahkan penerjemahan mockup HTML Stitch dan desain desktop/mobile yang lebih bebas.
- TypeScript dan pemisahan route/fitur/domain bisa dipertahankan ketika menambah klien mobile sendiri.

**Kekurangan**
- Konsep server/client component, caching, dan cookie auth menambah hal yang harus dipahami pemula.
- SSR Supabase saat ini memakai paket `@supabase/ssr` yang dokumentasinya masih menyebut beta; versi dan perubahan harus ditinjau ketika implementasi dimulai.
- UI native Android/iOS kelak tidak otomatis bisa memakai komponen DOM. Mobile perlu klien tampilan tersendiri.

### Alternatif B — Expo + Expo Router sebagai satu aplikasi universal

**Kelebihan**
- Satu navigasi React Native dapat berjalan di Android, iOS, dan web; React Native Web mendukung reuse beberapa UI.
- Sangat sesuai jika aplikasi mobile native menjadi sasaran dekat, bukan sekadar kemungkinan masa depan.
- Expo memiliki panduan Supabase untuk React Native dan dukungan web; ada opsi static dan server rendering di web.

**Kekurangan**
- Mockup Stitch adalah HTML/CSS web. Komponen perlu diterjemahkan ke primitive React Native atau dipisah ke komponen web dan native, sehingga “satu codebase” tidak selalu berarti satu UI tanpa kompromi.
- Fitur web responsif yang bebas memakai DOM/CSS mungkin membutuhkan implementasi web khusus. Bila mayoritas kebutuhan dekat adalah web, proyek mengoptimalkan pengalaman lintas platform sejak awal sebelum kebutuhan mobile jelas.
- SSR web di Expo memiliki pilihan output dan batas pemisahan static/server yang perlu diputuskan dan disesuaikan dengan autentikasi personal.

### Alternatif C — React + Vite sebagai web SPA, lalu Expo untuk mobile

**Kelebihan**
- Setup web SPA sederhana dan cepat untuk aplikasi internal/member yang sepenuhnya berada di balik login.
- CSS/HTML memberi kecocokan tinggi dengan mockup Stitch; Supabase JS dapat dipakai dari browser dengan RLS.
- Klien Expo dapat ditambahkan terpisah ketika kebutuhan native benar-benar ada.

**Kekurangan**
- Pengelolaan sesi terlindungi dan rendering awal lebih bergantung pada browser dibanding Next.js SSR; perlu hati-hati pada redirect, loading, dan penyegaran sesi.
- Bertambah dua aplikasi untuk web dan mobile, dan tidak memperoleh komponen UI yang sama secara otomatis.
- Jika halaman publik seperti landing atau katalog publik nanti penting, rendering web perlu direncanakan terpisah.

### Rekomendasi

Pilih **Next.js + TypeScript untuk web sekarang**, lalu evaluasi **Expo** hanya saat ada kebutuhan mobile yang konkret. Aplikasi privat dan mockup yang sudah tersedia berorientasi web; pilihan ini mengutamakan penerjemahan desain dan sesi server pada tahap pertama tanpa menutup jalur native. Berbagi model data, tipe, validasi bentuk data, dan aturan domain; jangan menjanjikan reuse tampilan web/native penuh.

## 4. Integrasi Supabase

Supabase cocok untuk kebutuhan yang tertulis di `AGENTS.md`: PostgreSQL sebagai sumber data, Auth untuk akun, Storage untuk media, dan RLS untuk batas akses. Dokumentasi resmi menyediakan setup SSR untuk Next.js serta setup React Native/Expo.

Usulan batas integrasi:
- **Browser:** hanya URL proyek dan publishable key. RLS wajib membatasi setiap tabel/bucket yang terekspos.
- **Next server:** klien server memakai cookie session pengguna; verifikasi identitas/claims di server untuk route terlindungi. Jangan menganggap pemeriksaan UI sebagai otorisasi.
- **Admin:** operasi rutin tetap menggunakan sesi admin terotorisasi dan RLS. Secret/service-role key hanya untuk kebutuhan server khusus yang dibenarkan, tidak pernah dikirim ke browser atau mobile.
- **Mobile mendatang:** buat klien Supabase untuk native dengan penyimpanan sesi yang sesuai platform dan deep link untuk flow auth.
- **Storage:** bucket dan policy disiapkan untuk profil, jurnal, serta GPX dengan kepemilikan dan akses yang jelas; validasi file dilakukan sebelum pemrosesan.
- **RLS/database:** semua tabel/bucket privat perlu kebijakan eksplisit dan pengujian allow/deny untuk user, member/admin, dan akses tanpa login. Belum ada skema untuk ditinjau; jangan membuat atau mengubah database dalam tahap ini.

## 5. Rancangan arsitektur dan struktur folder

Usulan modular monolith untuk awal: satu aplikasi web dengan batas fitur yang jelas, tanpa microservices atau monorepo sebelum dibutuhkan.

```text
summit/
├─ AGENTS.md
├─ docs/
│  ├─ PROJECT_PLAN.md
│  └─ TECHNICAL_DECISIONS.md
├─ design-reference/             # Sumber Stitch, tetap sebagai referensi
├─ public/                       # Aset publik yang telah disetujui
├─ src/
│  ├─ app/                       # Route/layout Next.js; halaman dan route handler
│  ├─ components/                # Komponen UI generik
│  ├─ features/
│  │  ├─ auth/
│  │  ├─ mountains/
│  │  ├─ weather/
│  │  ├─ gpx/
│  │  ├─ plans/
│  │  ├─ journals/
│  │  └─ admin/
│  ├─ domain/                    # Aturan dan tipe bisnis tanpa ketergantungan UI
│  ├─ lib/
│  │  ├─ supabase/               # Klien browser/server dan sesi
│  │  ├─ validation/             # Validasi input
│  │  └─ integrations/           # Adaptor cuaca/peta
│  └─ styles/                    # Token Dark Outdoor Adventure dan CSS global
└─ supabase/
   ├─ migrations/                # Migrasi SQL berversi (setelah disetujui)
   └─ tests/                     # Pemeriksaan policy RLS
```

Untuk mobile nanti, pertimbangkan menambah `apps/mobile/` dan `packages/domain/` hanya bila ada kebutuhan nyata berbagi kode. Jangan membuat scaffold sekarang. Hindari menyimpan rahasia di `public/` atau konfigurasi yang masuk bundle.

## 6. Roadmap pengembangan bertahap

Fondasi web disetujui dan siap ditinjau. Tahap fitur berikutnya tetap menunggu keputusan produk yang belum ditentukan.

1. **Persetujuan fondasi — selesai** — Next.js + TypeScript, Tailwind lokal, dan Supabase disetujui. Keputusan cakupan MVP, aturan invitation/admin pertama, privasi rencana/jurnal, provider cuaca/peta, serta koreksi istilah peta offline masih terbuka.
2. **Scaffold dan sistem visual — selesai, menunggu review** — struktur aplikasi, token Stitch, shell responsif, dan environment lokal telah disiapkan. Lint serta production build berhasil. Pertahankan sumber Stitch.
3. **Rancangan data dan keamanan — sebagian** — skema role/profil/invitation diperiksa read-only. Draf RLS persetujuan anggota tersedia lokal; policy lain, Storage, dan pengujian allow/deny lintas peran masih perlu ditinjau.
4. **Akses privat dan profil — sebagian** — login/reset password dan halaman status berbasis role tersedia. Halaman admin untuk meninjau dan menyetujui anggota serta migrasi RLS telah disiapkan lokal. Penerapan migrasi, penetapan admin pertama, pemadaman signup publik, dan pendaftaran invitation code masih diperlukan sebelum alur ini aktif di Supabase.
5. **Katalog gunung dan admin dasar — sebagian** — halaman jelajah, filter pencarian/wilayah/urut, dan detail gunung, jalur, serta sumber disiapkan dari skema aktual. Policy baca RLS belum dibuat; administrasi CRUD tetap tahap berikutnya.
6. **Cuaca bersumber** — integrasi provider terpilih, waktu data, keadaan usang/gagal, tanpa klaim real-time palsu.
7. **GPX dan peta daring** — upload GPX milik anggota, validasi ukuran/jenis/struktur, track/waypoint, jarak/elevasi bila ada; tanpa tile offline.
8. **Rencana pendakian** — pembuatan, kapasitas, checklist, kode join yang dapat diputar/nonaktif, dan pencegahan join ke rencana penuh/tertutup.
9. **Jurnal dan pengumuman** — cerita/foto, hubungan ke rencana, riwayat profil, pengumuman admin.
10. **Pengerasan dan rilis** — aksesibilitas, viewport mobile/desktop, RLS lintas akun/role, monitoring, backup, deployment dan panduan pengguna.

### Gerbang verifikasi setiap tahap
Pemilik meninjau hasil tahap sebelum tahap berikutnya. Untuk menyebut fungsi selesai, verifikasi alur normal dan gagal, tampilan mobile/desktop, akses lintas pengguna/role, serta pemeriksaan otomatis/manual yang benar-benar dijalankan. Status dan bukti pengujian harus dicatat; jangan menyebut prototipe statis sebagai integrasi backend.

## 7. Menjalankan dan menguji

Jalankan `npm run dev` dari root workspace. `npm run lint` dan `npm run build` berhasil. Belum ada automated test yang dibuat/dijalankan. Migrasi lokal ada di `supabase/migrations/20261214010000_member_approval.sql`; belum dijalankan ke Supabase. Signup publik tetap memerlukan penonaktifan sebelum peluncuran alur privat.

## 8. Persetujuan yang diminta

Stack awal disetujui. Login, pemeriksaan role, halaman anggota/admin, dan draf migrasi persetujuan tersedia lokal. Aktivasi masih menunggu review dan penerapan migrasi, admin pertama, keputusan akun yang sudah otomatis mendapat role `member`, penonaktifan signup publik, serta halaman pendaftaran undangan.

## 9. Catatan penyelarasan alur dan UI anggota

Setelah masukan pemilik bahwa alur setelah login terasa membingungkan dan berbeda dari Stitch, login kini mengarahkan akun yang disetujui langsung ke Beranda anggota. Pemeriksaan role mengarahkan admin ke area admin dan akun pending ke halaman status. Beranda anggota menjadi tujuan masuk, dengan navigasi desktop di header dan navigasi bawah pada layar kecil. Jelajah dan detail gunung memakai shell yang sama.

Navigasi Rencana, Jurnal, Peta, dan Profil kini memiliki tujuan route yang jelas. Rencana/Jurnal/Peta masih berupa penjelasan bahwa fitur belum tersedia; halaman-halaman ini belum terintegrasi dengan data. Cuaca dinyatakan belum tersedia sampai provider dipilih. Katalog hanya memakai data Supabase nyata dan menampilkan keadaan kosong bila data/policy baca belum tersedia. Tidak ada data gunung contoh, perubahan database, atau perubahan file Stitch.

Lint dan production build berhasil setelah perubahan alur/UI. Pemeriksaan screenshot browser tidak menghasilkan gambar halaman Edge yang dapat dipercaya, sehingga pemeriksaan rendering visual manual mobile/desktop masih diperlukan.

## 11. Pembaruan redesign dan katalog awal — 15 Desember 2026

Pemilik menyetujui implementasi visual serta seed katalog. Komposisi beranda anggota, kartu katalog, metadata elevasi/lokasi, dan hero detail diperbarui mengikuti arahan Near-Black Outdoor Premium. Supabase Auth, query, RLS, aturan role, jalur, dan GPX tidak diubah.

Schema, enum `mountain_status`, constraint, foreign key, dan RLS tabel `mountains`, `mountain_sources`, `hiking_routes` diperiksa di SQL Editor. Policy existing untuk baca data terpublikasi bagi member sudah ada; proposal RLS tidak dijalankan. Seed idempotent yang disetujui menambahkan sumber untuk 6 gunung; record Ciremai yang sudah ada tidak ditimpa. Ciremai, Gede, dan Pangrango berstatus published (elevasi 3.078, 2.958, dan 3.019 mdpl); Cikuray, Papandayan, dan Galunggung berstatus draft dengan elevasi kosong karena sumber berbeda. Verifikasi pasca seed menunjukkan 2, 1, 1, 2, 2, dan 2 sumber berturut-turut. Tidak ada route atau GPX palsu.

Foto resmi belum tersedia pada `cover_image_path`, sehingga aplikasi memberi label “Ilustrasi medan” pada fallback. `npm run lint` dan `npm run build` lulus. Landing publik diperiksa pada viewport 390 × 844 px; halaman anggota yang memerlukan autentikasi lokal belum bisa diperiksa secara visual karena sesi tersebut tidak tersedia pada tab uji. Tidak ada kata sandi yang digunakan.

## 10. Redesign Dark Outdoor Adventure

Pada 15 Desember 2026, pemilik menyetujui design system baru sebagai referensi visual utama. Token CSS, komponen autentikasi, navigasi anggota/admin, beranda, katalog, rencana, profil, dan panel admin diselaraskan ke permukaan hijau gelap, aksen hijau, border tipis, serta responsif mobile-first. Ikon navigasi anggota menjadi SVG outline dan ilustrasi lokal memakai warna malam.

Perubahan ini hanya menyentuh presentasi frontend dan dokumentasi. Tidak ada dependency baru, migrasi yang diterapkan, query bisnis/Server Action yang diubah, atau file referensi Stitch yang diedit. Belum ada aset foto lokal yang disediakan; ekspor Stitch memakai gambar eksternal, sehingga UI tidak menyalin URL gambar demo. Admin saja boleh mengunggah/mengelola GPX; halaman pengguna tetap hanya untuk visualisasi sesuai aturan akses.








