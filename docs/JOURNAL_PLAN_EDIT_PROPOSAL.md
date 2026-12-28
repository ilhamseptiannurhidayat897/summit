# Penyimpanan jurnal dan edit rencana

## Status

Halaman jurnal, formulir, detail, dan edit sudah disiapkan di aplikasi. Penyimpanan membutuhkan tabel `hiking_journals` yang belum terdapat dalam migrasi proyek. Tidak ada perubahan yang dijalankan di Supabase.

Formulir edit rencana memakai data yang sudah tersimpan dan mengirim perubahan ke `hiking_plans`. Migrasi lokal saat ini belum menyediakan pembaruan seluruh kolom rencana. Penyimpanan edit bergantung pada dukungan pembaruan di database yang digunakan.

## Usulan data jurnal

| Kolom | Tipe | Isi |
|---|---|---|
| `id` | UUID | Identitas jurnal, dibuat otomatis |
| `user_id` | UUID | Pemilik jurnal, terkait akun |
| `title` | text | Judul, maksimal 90 karakter |
| `body` | text | Cerita, maksimal 10.000 karakter |
| `entry_date` | date | Tanggal pendakian |
| `mountain_id` | UUID, opsional | Gunung terkait dari katalog |
| `plan_id` | UUID, opsional | Rencana terkait yang dapat diakses pemilik |
| `photo_url` | text, opsional | Tautan foto HTTPS |
| `created_at` dan `updated_at` | timestamptz | Waktu pembuatan dan perubahan |

Jurnal ditujukan untuk pemilik akun. Foto saat ini menggunakan tautan; unggah foto ke Supabase Storage memerlukan rancangan penyimpanan terpisah. Tautan foto dapat mengirim permintaan ke penyedia gambar ketika ditampilkan.

## Dampak

Tabel baru menyimpan jurnal dan tidak memerlukan penghapusan data lama. Edit rencana memperbarui judul, gunung, jalur, tanggal, kapasitas, dan catatan pada rencana yang dipilih. Kapasitas tidak boleh lebih kecil dari jumlah anggota aktif. Kode rombongan dan checklist tetap terkait dengan rencana yang sama.

Rancangan database perlu ditinjau dan disetujui pemilik sebelum diterapkan. Sampai penyimpanan tersedia, halaman jurnal menampilkan pemberitahuan dan penyimpanan edit dapat gagal jika database belum mendukungnya.
