# Instruksi Proyek SUMMIT

## Konteks produk
- SUMMIT adalah aplikasi privat pendamping pendakian. Tagline: “Your Journey, Better Prepared.”
- Bahasa UI dan dokumentasi untuk pemilik produk: Bahasa Indonesia.
- Brief produk utama ada pada dokumentasi `docs/`. Jika brief dan referensi desain bertentangan, brief produk utama yang berlaku; catat konflik di dokumentasi dan jangan mengubah keputusan produk tanpa persetujuan pemilik.
- Rujuk desain Stitch terbaru di `design-reference/stitch_summit_hiking_companion_app/` sebagai sistem visual utama. Gunakan karakter Dark Outdoor Adventure, palet, tipografi, dan pola responsif dari `summit_design_system.md`; referensi Stitch lama hanya sebagai pelengkap bila tidak bertentangan.

## Aturan produk wajib
- Akses aplikasi privat. Registrasi wajib memakai invitation code dan menunggu persetujuan admin. Tidak ada pendaftaran publik bebas.
- Member tidak boleh mengelola data gunung/jalur resmi; hanya admin.
- Fitur peta hanya memvisualisasikan file GPX yang diunggah administrator, waypoint, serta jarak/elevasi bila tersedia. Hanya admin boleh mengunggah dan mengelola GPX. **Jangan membuat unduh peta offline, penyimpanan tile offline, atau menu peta offline.**
- Data cuaca harus menyebut sumber dan waktu pembaruan. Jangan tampilkan data contoh sebagai kondisi real-time.
- Rencana memakai kode unik untuk bergabung. Hanya rencana terbuka menerima anggota; leader bisa menonaktifkan atau mengganti kode.

## Keamanan dan data
- Supabase adalah backend yang direncanakan: PostgreSQL, Auth, Storage, dan RLS. Periksa migrasi/skema yang ada sebelum mengusulkan perubahan database. Jika belum ada, jelaskan sebelum membuat skema.
- Aktifkan RLS pada data privat dan tulis kebijakan minimum-akses untuk tiap tabel/storage bucket. Uji akses lintas pengguna dan peran admin/member.
- Jangan pernah menaruh service role key atau rahasia server di browser, repositori, maupun log. Gunakan environment variables dan sediakan `.env.example` hanya dengan placeholder.
- Validasi input di server. Validasi ukuran/jenis dan struktur GPX sebelum diparse atau disimpan; jangan percaya ekstensi file saja.
- Pisahkan UI, aturan domain, dan akses data. Hindari duplikasi logika.

## Cara bekerja
- Kerjakan bertahap; jangan membangun seluruh fitur sekaligus.
- Ikuti roadmap dan minta persetujuan pemilik sebelum mulai implementasi fitur atau mengubah keputusan produk.
- Jelaskan perubahan dalam bahasa sederhana, sebutkan file yang diubah dan langkah menjalankan/menguji setelah aplikasi tersedia.
- Jangan mengklaim pekerjaan selesai atau teruji jika belum benar-benar diuji.
- Jangan menambah dependency atau skema database tanpa alasan yang didokumentasikan.


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
