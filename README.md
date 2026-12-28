# SUMMIT

Aplikasi pendamping perjalanan untuk komunitas pendaki. Tagline: **Your Journey, Better Prepared.**

## Status

Fondasi web awal menggunakan Next.js App Router, TypeScript, Tailwind CSS, dan desain Nature Editorial. Halaman beranda saat ini adalah shell visual; autentikasi dan fitur produk belum diimplementasikan.

## Menjalankan secara lokal

Persyaratan: Node.js 20.9 atau lebih baru dan npm.

```bash
npm run dev
```

Buka http://localhost:3000. Environment Supabase lokal dibaca dari `.env.local`; jangan pernah memasukkan secret/service-role key ke file berawalan `NEXT_PUBLIC_`.

## Dokumen proyek

- `AGENTS.md` — instruksi permanen produk dan pengembangan.
- `docs/PROJECT_PLAN.md` — cakupan dan roadmap.
- `docs/TECHNICAL_DECISIONS.md` — rekomendasi teknologi dan keputusan teknis.
- `design-reference/` — sumber desain Stitch, dipertahankan sebagai referensi.
