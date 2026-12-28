# SUMMIT — Technical Decisions

Status: fondasi web dan redesign Dark Outdoor Adventure disetujui  
Tanggal: 15 Desember 2026

Dokumen ini mencatat evaluasi awal dan keputusan pemilik. Stack web telah disetujui; login/reset password serta draf alur persetujuan anggota memakai Supabase Auth telah dibuat. Pemilik membagikan inspeksi skema melalui SQL Editor: role enum berisi `admin`/`member`; trigger `handle_new_user()` membuat profil dan otomatis memberi role `member`; hasil inspeksi policy belum menunjukkan policy RLS untuk tabel terkait. Auth publik sebelumnya teramati mengizinkan signup (`disable_signup=false`). Migrasi lokal menyiapkan role pending sebagai ketiadaan baris role, tetapi belum dijalankan. Database dan pengaturan Auth belum diubah.

## Ringkasan rekomendasi

| Area | Rekomendasi | Status |
|---|---|---|
| Web | Next.js App Router + TypeScript | Disetujui |
| Styling | Tailwind CSS lokal dan token dari Stitch | Disetujui |
| Mobile mendatang | Expo/React Native sebagai aplikasi terpisah bila kebutuhannya nyata | Keputusan nanti |
| Backend | Supabase Auth, PostgreSQL, Storage, RLS | Disetujui; skema diperiksa read-only; migrasi persetujuan masih lokal |
| Validasi | Validasi server; pustaka skema seperti Zod dapat dipertimbangkan setelah stack disetujui | Belum diputuskan |
| Peta/cuaca | Pilih provider, lisensi dan batas biaya sebelum integrasi | Belum diputuskan |

## 1. Perbandingan teknologi frontend

### Opsi A: Next.js App Router + TypeScript untuk web, Expo kelak

**Kesesuaian:** paling sesuai dengan kebutuhan sekarang yang berorientasi web responsive-first dan mockup HTML/CSS Stitch.

**Kelebihan**
- Routing, layout bertingkat, server rendering, dan React Server/Client Components terintegrasi dalam framework. Itu berguna untuk layout publik/onboarding dan area anggota yang perlu sesi.
- Web CSS memberi kontrol penuh untuk responsif, tipografi, grid desktop, dan menerjemahkan HTML Stitch.
- Supabase mendokumentasikan pola SSR Next.js berbasis cookie session.
- Tidak menghalangi Android/iOS: Supabase tetap menjadi backend; aplikasi Expo dapat dibuat belakangan dan berbagi kontrak/domain yang tidak terikat DOM.

**Kekurangan**
- Lebih banyak konsep dibanding SPA sederhana: server/client boundary, cookies, caching, dan perilaku render.
- Paket Supabase SSR resmi, `@supabase/ssr`, masih disebut beta dalam dokumentasi yang diperiksa; perlu pin/upgrade dengan review changelog.
- Tampilan React DOM tidak dapat langsung menjadi tampilan native React Native. Ada biaya membuat UI mobile.

### Opsi B: Expo + Expo Router untuk Android, iOS, dan web

**Kesesuaian:** terbaik bila prioritas utama sudah bergeser ke satu produk universal dan mobile native akan dibuat segera.

**Kelebihan**
- Navigasi berbasis file dan komponen dapat dipakai lintas Android, iOS, dan web.
- Dapat mengakses kemampuan native dengan jalur Expo; panduan Supabase untuk Expo/React Native tersedia.
- Web mendukung static rendering maupun server rendering dengan konfigurasi Expo Router.

**Kekurangan**
- UI harus memakai React Native primitives untuk reuse native, bukan bebas memakai semua HTML/CSS dari mockup. Elemen web kompleks dapat memerlukan komponen web-only atau implementasi platform khusus.
- Output web static dan server mempunyai semantik berbeda. Panduan Expo menyebut data static ditentukan saat build dan SSR dijalankan saat request; kebutuhan halaman autentikasi dinamis perlu desain yang cermat.
- Menargetkan native sekaligus sejak awal menambah keputusan dan pemeriksaan platform yang belum diperlukan untuk deliverable pertama.

### Opsi C: React + Vite sebagai web SPA, Expo terpisah nanti

**Kesesuaian:** alternatif ringan bila SUMMIT dipastikan hanya menjadi aplikasi web privat dan kebutuhan SEO/server rendering rendah.

**Kelebihan**
- Model React/DOM dan CSS langsung cocok dengan desain Stitch.
- Setup SPA relatif sederhana dan dapat berkomunikasi langsung dengan Supabase memakai publishable key plus RLS.
- Dapat menyajikan aplikasi privat/member yang sebagian besar interaktif di browser.

**Kekurangan**
- Auth dan data awal umumnya dimuat setelah browser berjalan; loading, navigasi terlindungi dan sesi perlu ditangani dengan disiplin.
- Tidak memberi UI native. Aplikasi mobile nanti tetap klien terpisah.
- Landing/publik dan metadata yang memerlukan HTML server atau render statis membutuhkan pendekatan tambahan.

### Kesimpulan

Pemilik menyetujui **Opsi A** untuk tahap pertama. Fokus yang terlihat saat ini adalah web responsive; visual Stitch memakai HTML/CSS; kebutuhan login privat dan Supabase cocok dengan rendering server untuk sebagian route. Jangan membangun mobile bersamaan. Jika keputusan produk kemudian menyatakan Android/iOS harus hadir bersama MVP, evaluasi ulang Opsi B sebelum scaffold.

## 2. Integrasi Supabase yang direkomendasikan

### Auth dan sesi
- Next.js: `@supabase/ssr` membuat klien browser/server dan menyimpan sesi dalam cookies. Verifikasi user/claims di sisi server untuk route privat; jangan mengandalkan hide/show UI sebagai kontrol keamanan.
- Expo/native nanti: gunakan Supabase JS dengan penyimpanan sesi khusus native, deep link untuk callback, dan alur yang diuji pada iOS/Android.
- Pendaftaran tetap privat: invitation code dan persetujuan admin adalah aturan produk. Tabel invitation sudah ada; alur pendaftaran invitation code dan keputusan admin pertama tetap perlu diselesaikan.

### Database dan RLS
- PostgreSQL menyimpan entitas produk; seluruh tabel yang tersedia lewat API perlu grants dan policy yang eksplisit.
- Tulis policy per operasi yang dibutuhkan serta kasus uji allow/deny bagi anon, user pemilik, anggota lain dan admin.
- Gunakan transaksi/constraint atau fungsi database yang ditinjau untuk aturan yang rentan kondisi balapan, seperti kapasitas rencana dan penggunaan kode join.
- Jangan menjalankan SQL atau mengubah Supabase sebelum desain skema dan dampaknya dijelaskan serta disetujui. Migrasi persetujuan saat ini hanya draf lokal.

### Persetujuan anggota — draf implementasi
- Akun pending direpresentasikan oleh profil tanpa baris pada `user_roles`. Role `member` berarti disetujui; role `admin` membuka dashboard admin.
- Trigger lama `handle_new_user()` otomatis memberi role `member`, sehingga tidak menerapkan persetujuan. Draf migrasi menggantinya agar hanya membuat profil.
- Draf migration membuat policy agar pengguna membaca profil/role sendiri, admin meninjau daftar pemohon dan memberi role member. RPC daftar pemohon memeriksa role admin di server database.
- Migrasi tidak menghapus atau mengubah role yang sudah ada. Akun yang sudah otomatis mendapat `member` tetap demikian sampai pemilik memutuskan penanganannya. Admin pertama harus ditetapkan melalui operasi terpisah oleh pemilik proyek.
- Signup publik masih aktif saat terakhir diperiksa. Nonaktifkan sebelum alur undangan privat diluncurkan; halaman pendaftaran undangan belum dibuat.

### Katalog gunung — draf implementasi
- Skema aktual: `mountains` menyediakan nama/slug, lokasi, elevasi, koordinat, deskripsi, path cover, status, dan audit; `hiking_routes` menyediakan basecamp, jarak, durasi, deskripsi, status, dan audit; `mountain_sources` menyimpan nama/url/catatan/waktu verifikasi.
- RLS aktif pada ketiga tabel, tetapi inspeksi `pg_policies` belum menunjukkan policy baca. UI memakai sesi member/admin dan hanya mengambil data melalui publishable client; RLS tetap menjadi batas akses.
- Policy anggota hanya boleh menampilkan status yang terverifikasi/publik. Nilai dan tipe dasar `mountain_status` masih diperiksa; jangan menebaknya atau menampilkan contoh sebagai data gunung resmi. Belum ada migrasi katalog dan database tidak diubah.

### Storage
- Tentukan bucket privat dan struktur kepemilikan untuk GPX, foto profil dan foto jurnal. Signed URL, bila digunakan, harus berumur terbatas dan mengikuti policy akses.
- Periksa isi/ukuran file di sisi server atau proses tepercaya. GPX hanya diparse setelah validasi XML/format; batasi ukuran dan jumlah titik setelah nilai produk ditentukan.

### Kunci dan batas kepercayaan
- Browser/native hanya memakai publishable key. Kerahasiaan data berasal dari policy RLS, bukan dari key publik.
- Secret/service-role key mempunyai hak istimewa bypass RLS; simpan hanya pada server/secret store dan jangan kirim ke klien.
- Untuk administrasi, gunakan jalur server yang memeriksa hak admin. Bila ada operasi backend yang memang membutuhkan secret, minimalkan lingkup dan dokumentasikan alasannya.

### Cuaca dan peta
- Cuaca: adaptor provider terpisah dari UI; simpan/sertakan nama sumber dan waktu data, dan tandai data usang/gagal dengan jujur.
- Peta: gunakan provider yang lisensi attribution, penggunaan tile dan biayanya telah diperiksa. GPX hanya dikelola admin; pengguna hanya melihat visualisasi online yang diizinkan oleh policy.
- Dilarang oleh `AGENTS.md`: unduh peta offline, tile offline, dan menu offline. Design system Stitch menyebut hal tersebut; konflik ini hanya dicatat. File desain belum diubah.

## 3. Usulan struktur folder

```text
src/
├─ app/                     # Route dan layout Next.js
├─ components/              # UI generik: tombol, kartu, input, navigasi
├─ features/
│  ├─ auth/                 # Login, undangan, status persetujuan, profil
│  ├─ mountains/            # Katalog gunung/jalur dan pencarian
│  ├─ weather/              # Forecast dan metadata sumber
│  ├─ gpx/                  # Upload, validasi, parsing dan visualisasi
│  ├─ plans/                # Rencana, kode gabung, anggota, checklist
│  ├─ journals/             # Cerita, foto, riwayat
│  └─ admin/                # Persetujuan dan data resmi
├─ domain/                  # Tipe dan aturan bisnis yang independen dari UI
├─ lib/
│  ├─ supabase/             # Client server/browser dan helper sesi
│  ├─ validation/           # Validasi input bersama jika aman
│  └─ integrations/         # Provider cuaca/peta
└─ styles/                  # CSS dan design tokens
supabase/
├─ migrations/              # SQL berversi, setelah desain disetujui
└─ tests/                   # Pemeriksaan policy dan izin
public/                     # Aset publik yang disetujui
```

Untuk aplikasi mobile, pertimbangkan `apps/mobile/` dan `packages/domain/` setelah ada kebutuhan lintas-klien. Hindari monorepo, microservices, dan abstraksi berbagi UI sebelum manfaatnya terbukti.

## 4. Risiko dan mitigasi teknis

| Risiko | Mitigasi usulan |
|---|---|
| Kebijakan RLS terlalu longgar | Policy minimum per operasi, tes allow/deny lintas role, review migrasi |
| Secret bocor ke bundle klien | Hanya publishable key di klien; secret server-only dan pemeriksaan output build |
| Sesi SSR dan browser tidak sinkron | Ikuti panduan Supabase SSR terbaru, verifikasi claims di server, uji refresh/login/logout |
| GPX besar atau berbahaya | Batasi ukuran/titik, validasi struktur XML, tangani error, proses terisolasi bila perlu |
| UI web sulit dipakai ulang native | Bagikan tipe/domain; bangun UI native terpisah dan ukur kebutuhan sebelum monorepo |
| Data cuaca dianggap live padahal lama | Tampilkan provider dan timestamp serta status usang/kegagalan |
| Stitch menyiratkan peta offline | Brief `AGENTS.md` berlaku; revisi design system hanya setelah persetujuan produk |

## 5. Keputusan yang menunggu pemilik

1. **Disetujui:** Next.js + TypeScript untuk web awal; Expo dievaluasi bila aplikasi mobile memiliki kebutuhan konkret.
2. **Disetujui:** Tailwind lokal; implementasi tidak bergantung pada Tailwind CDN runtime.
3. Tetapkan apakah landing/onboarding dapat dilihat tanpa login atau seluruh isi selain masuk/daftar harus berada di area anggota.
4. Pilih provider peta dan cuaca beserta batas biaya/lisensinya.
5. Tinjau dan terapkan draf migrasi persetujuan; tetapkan admin pertama dan kebijakan akun yang sudah memiliki role `member`.
6. Putuskan visibilitas rencana/jurnal: pemilik, peserta terkait, atau semua anggota.
7. Sebelum anggota memakai aplikasi, nonaktifkan pendaftaran publik di pengaturan Auth Supabase; flow invitation code masih perlu dibangun.
8. Jangan kirim service-role/secret API key. Untuk identifikasi admin pertama, pemilik dapat memeriksa user ID melalui SQL Editor setelah meninjau migrasi.
9. Setujui perubahan dokumentasi desain untuk menghapus klaim peta luring di kemudian hari; tidak ada perubahan desain pada tahap ini.

## 6. Catatan implementasi alur anggota

- Login mengarahkan akun disetujui langsung ke Beranda anggota; admin menuju dashboard admin dan akun pending tetap di halaman status.
- Shell responsif menyediakan header desktop dan tab bawah pada layar kecil. Beranda dan katalog sebelumnya mengikuti palet Nature Editorial.
- Rencana, Jurnal, dan Peta saat ini adalah halaman status fitur yang belum tersedia, bukan integrasi data.
- Cuaca menyatakan belum tersedia tanpa kondisi contoh. Katalog/detail hanya memakai record Supabase; policy baca untuk tabel gunung/jalur belum tersedia.
- Lint dan production build berhasil. Pemeriksaan visual browser belum tervalidasi karena screenshot yang dikembalikan bukan halaman aplikasi; tinjauan visual manual tetap diperlukan.
- Perubahan ini tidak mengubah database, migrasi, keputusan produk, atau berkas desain sumber.

## 7. Keputusan visual baru — Dark Outdoor Adventure

Disetujui pemilik pada 15 Desember 2026 untuk menjadikan `design-reference/stitch_summit_hiking_companion_app/summit_design_system.md` dan 14 ekspor layar di direktori yang sama sebagai referensi utama redesign. Keputusan ini menggantikan instruksi visual Nature Editorial sebelumnya; arahan dalam `AGENTS.md` diperbarui. Aturan produk, keamanan, Supabase, dan akses GPX tetap berlaku.

Token utama: Deep Forest `#101713`, Pine Shadow `#151E18`, Moss Slate `#19231D`, Canopy Elevated `#24342A`, Primary Green `#21B66F`, Soft Green `#8BCB9D`, Warm Amber `#E6A86B`, teks `#F0F3EF`/`#A3AEA5`, dan border `#2D3B31`. Heading memakai Plus Jakarta Sans; body memakai Inter. Kartu memiliki radius 14–18 px dan border tipis; layout acuan mobile 390 px dengan margin 20 px, lalu konten desktop terpusat.

Implementasi saat ini memakai token CSS, latar dan kartu gelap, tombol aksen, kontrol form gelap, shell admin bersidebar pada desktop, navigasi mobile, serta ikon outline SVG. Folder Stitch berisi HTML dengan gambar yang di-host eksternal, bukan gambar lokal; jangan memasukkan URL mockup sebagai aset produksi. Untuk memakai fotografi, tunggu aset yang disetujui atau path cover resmi dari storage yang policy-nya sudah diverifikasi.

Keterbatasan pemeriksaan visual: preview `file://` diblokir oleh browser dan tangkapan layar Edge yang tersedia bukan halaman SUMMIT. Rendering lintas viewport masih perlu diperiksa langsung sebelum redesign dinyatakan final. Lint dan production build dijalankan setelah implementasi dan berhasil.

## Referensi resmi yang diperiksa

- [Next.js App Router](https://nextjs.org/docs/app) — struktur route, layout dan komponen server/client.
- [Supabase SSR Auth](https://supabase.com/docs/guides/auth/server-side) — cookie session dan status paket `@supabase/ssr`.
- [Supabase membuat client SSR untuk Next.js](https://supabase.com/docs/guides/auth/server-side/creating-a-client?environment=server-action) — pola client dan verifikasi claims.
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) — kebijakan akses database dan prinsip kunci rahasia.
- [Supabase + Expo](https://docs.expo.dev/guides/using-supabase/) — integrasi Expo dengan Supabase.
- [Expo Router](https://docs.expo.dev/router/introduction/) — navigasi universal Android/iOS/web.
- [Expo untuk web](https://docs.expo.dev/workflow/web/) dan [SSR/static rendering](https://docs.expo.dev/router/web/server-rendering/) — mode render web dan trade-off.





# Keputusan visual terbaru — Near-Black Outdoor Premium

Tanggal: 15 Desember 2026  
Status: disetujui pemilik untuk redesign frontend

Brief visual terbaru dari pemilik menetapkan palet netral **Near-Black Outdoor Premium** dan menggantikan palet hijau yang tercantum pada `summit_design_system.md`. Ini hanya perubahan arah visual; struktur fitur, alur privat, Supabase Auth, role, RLS, dan batas admin/member tetap berlaku. Referensi Stitch dipakai untuk komposisi, hierarki, tipografi, bentuk, dan pola responsif. Foto contoh pada HTML Stitch tidak diperlakukan sebagai data atau foto resmi SUMMIT.

Token yang berlaku untuk implementasi:

| Token | Nilai |
|---|---|
| Background / secondary | `#0B0D0C` / `#111613` |
| Surface / elevated | `#171D19` / `#202923` |
| Primary / hover / soft | `#477B5B` / `#568C69` / `#83A98C` |
| Text primary / secondary / muted | `#E8ECE8` / `#A0AAA2` / `#737F76` |
| Border | `#303A33` |
| Warning / error | `#D6A45F` / `#C87575` |

Penggunaan foto dibatasi pada URL gambar yang memang tersimpan di `mountains.cover_image_path`. Path storage yang bucket-nya belum terkonfirmasi tidak ditebak; gambar contoh Stitch tidak dipakai sebagai cover gunung resmi. Kartu tanpa cover memakai artwork netral sampai sumber foto yang dapat digunakan disetujui.

## Status katalog setelah pemeriksaan project — 15 Desember 2026

Pemeriksaan read-only di Supabase dashboard mengonfirmasi RLS aktif pada `mountains`, `mountain_sources`, dan `hiking_routes`, beserta policy admin dan policy baca member untuk record published. Proposal policy tambahan tidak dijalankan karena policy baca telah tersedia; tidak ada perubahan policy atau schema.

Seed idempotent yang disetujui pemilik dijalankan di `summit_db`. Setelah seed: enam gunung dan sepuluh sumber tercatat; row lama Ciremai tidak ditimpa. Ciremai (3.078 mdpl), Gede (2.958 mdpl), dan Pangrango (3.019 mdpl) published. Cikuray, Papandayan, dan Galunggung draft dengan `elevation_m = NULL` karena sumber resmi yang diperiksa berbeda. Tidak dibuat jalur atau GPX contoh. Tidak ada foto berlisensi/penggunaan yang disetujui; `cover_image_path` tidak diisi, dan UI menandai artwork pengganti sebagai ilustrasi.

Implementasi visual yang disetujui kini diterapkan pada `/anggota`, `/jelajah`, dan `/gunung/[slug]`. Pemeriksaan lint/build dan responsive pada viewport nyata masih perlu dilakukan sebelum status visual dinyatakan final.

---

