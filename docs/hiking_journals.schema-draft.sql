-- Draf struktur data saja. Belum siap dijalankan di lingkungan produksi.
-- Penerapan memerlukan persiapan database privat oleh administrator yang berwenang.
-- Tidak ada perubahan pada tabel yang sudah ada.

create table public.hiking_journals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  title text not null check (char_length(title) between 1 and 90),
  body text not null check (char_length(body) between 1 and 10000),
  entry_date date not null,
  mountain_id uuid references public.mountains(id),
  plan_id uuid references public.hiking_plans(id),
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
