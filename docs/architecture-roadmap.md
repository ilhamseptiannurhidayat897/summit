# Arsitektur dan Roadmap SUMMIT

Dokumen ini adalah proposal tahapan, bukan izin untuk langsung membangun fitur. Stack awal yang direkomendasikan: Next.js App Router, TypeScript, Tailwind CSS lokal, dan Supabase (Auth, PostgreSQL, Storage, RLS). Lihat `project-analysis.md` untuk alasan, inventaris, dan keterbatasan pemeriksaan.

## Prinsip arsitektur
1. Antarmuka responsif mengikuti desain Stitch terbaru dan token Dark Outdoor Adventure.
2. Pisahkan route/UI dari aturan bisnis dan akses data agar domain dapat dipakai aplikasi mobile di masa depan.
3. Server dan database adalah sumber otoritatif untuk status login, role, persetujuan dan otorisasi; RLS wajib melindungi data privat.
4. Data cuaca selalu membawa sumber dan waktu observasi/pembaruan; tampilkan keadaan gagal/kedaluwarsa dengan jujur.
5. Hanya admin dapat mengunggah/mengelola GPX. File yang boleh dilihat pengguna divalidasi lalu divisualisasikan pada peta online. Tidak ada unduh peta offline atau penyimpanan tile offline.
6. Migrasi SQL berversi; tidak ada perubahan database tanpa menjelaskan temuan dan dampaknya.

## Tahapan yang diusulkan

### 0. Persetujuan fondasi
- Setujui rekomendasi stack dan koreksi konflik desain peta offline.
- Konfirmasi batas MVP, aturan invitation code/persetujuan, sumber cuaca, penyedia peta, batas GPX/foto, dan peran admin.
- Hasil: keputusan produk/teknis tercatat; belum ada fitur aplikasi.

### 1. Fondasi aplikasi dan keamanan
- Scaffold Next.js + TypeScript, styling lokal dan token desain; siapkan lint/type-check sesuai pilihan tooling.
- Siapkan environment lokal dan `.env.example` tanpa rahasia.
- Hubungkan Supabase lokal/proyek dev setelah tersedia; telaah skema yang ada sebelum migrasi.
- Hasil: shell aplikasi responsif, dokumentasi cara menjalankan, migrasi awal yang ditinjau dan aturan RLS.

### 2. Akses privat dan profil
- Login, reset kata sandi, pendaftaran dengan invitation code, status menunggu persetujuan, keputusan admin dan profil.
- Tegakkan role/status di server, RLS, dan alur Storage foto profil.
- Hasil: alur anggota privat dapat dijalankan dengan otorisasi teruji.

### 3. Katalog gunung dan jelajah
- Data gunung/jalur resmi yang hanya dapat dikelola admin; pencarian/filter, detail dan basecamp.
- Buat layar admin dasar untuk data master dan invitation code.
- Hasil: katalog yang bersumber dari database, bukan data tiruan yang dianggap resmi.

### 4. Cuaca dengan sumber jelas
- Integrasikan penyedia yang disepakati; simpan/tampilkan sumber, waktu pembaruan, dan penanganan data usang/gagal.
- Hasil: cuaca tidak mengklaim real-time tanpa bukti.

### 5. GPX dan peta online
- Upload GPX milik sendiri, validasi isi/ukuran, tampilkan track dan waypoint; hitung jarak/elevasi jika data mendukungnya.
- Terapkan akses privat dan batasan Storage; dokumentasikan sumber tile peta.
- Hasil: visualisasi GPX daring tanpa peta offline.

### 6. Rencana dan bergabung
- Pembuatan rencana, gunung/jalur, tanggal, kapasitas, checklist, relasi GPX, daftar anggota, kode gabung yang dapat dinonaktifkan/diganti.
- Pastikan hanya rencana terbuka dan berkapasitas yang menerima anggota; cegah balapan kapasitas di database.
- Hasil: alur leader dan anggota dengan otorisasi server/RLS.

### 7. Jurnal dan foto
- Buat/edit jurnal, lampiran foto, kaitkan dengan rencana dan tampilkan riwayat pada profil.
- Hasil: konten hanya dapat diakses/diubah sesuai aturan privasi yang disepakati.

### 8. Pengumuman admin dan pengerasan rilis
- Pengumuman, GPX resmi bila dibutuhkan, audit alur admin, aksesibilitas/responsif, observabilitas, backup dan panduan rilis.
- Hasil: kandidat rilis dengan pemeriksaan keamanan dan alur penting yang diverifikasi.

## Kriteria sebelum menyatakan tahap selesai
Setiap tahap perlu ditinjau bersama pemilik produk. Verifikasi minimal mencakup alur berhasil dan gagal, ukuran layar mobile/desktop yang relevan, otorisasi lintas akun/role, dan hasil pemeriksaan otomatis/manual yang benar-benar dijalankan. Jangan menandai teruji sebelum pemeriksaan dilakukan.

## Pertanyaan keputusan untuk pemilik
- Apakah Next.js + TypeScript + Tailwind lokal disetujui?
- Apakah 13 layar Stitch menjadi acuan visual, dengan design system dikoreksi untuk menghapus klaim peta offline?
- Penyedia cuaca dan peta apa yang akan digunakan, serta apakah ada batas biaya/lisensi?
- Apa aturan invitation code (masa berlaku, sekali pakai, siapa yang membuat) dan apakah admin pertama dibuat manual?
- Apakah rencana/jurnal privat untuk anggota terkait atau bisa ditemukan seluruh anggota?
