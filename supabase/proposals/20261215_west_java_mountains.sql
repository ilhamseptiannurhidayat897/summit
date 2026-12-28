-- PROPOSAL ONLY — do not execute until the owner approves the reviewed rows.
-- No schema changes, deletes, updates, routes, or GPX files are included.
-- Re-runnable: existing mountain slugs and matching source rows are left untouched.

with seed(name, slug, province, regency, elevation_m, description, status) as (
  values
    (
      'Gunung Ciremai', 'gunung-ciremai', 'Jawa Barat',
      'Kuningan, Majalengka, Cirebon', 3078,
      'Gunung tertinggi di Jawa Barat, berada di wilayah Kabupaten Kuningan, Majalengka, dan Cirebon.',
      'published'::public.mountain_status
    ),
    (
      'Gunung Gede', 'gunung-gede', 'Jawa Barat',
      null, 2958,
      'Puncak Gunung Gede di kawasan Taman Nasional Gunung Gede Pangrango mencapai 2.958 mdpl.',
      'published'::public.mountain_status
    ),
    (
      'Gunung Pangrango', 'gunung-pangrango', 'Jawa Barat',
      null, 3019,
      'Puncak Gunung Pangrango di kawasan Taman Nasional Gunung Gede Pangrango mencapai 3.019 mdpl.',
      'published'::public.mountain_status
    ),
    (
      'Gunung Cikuray', 'gunung-cikuray', 'Jawa Barat',
      'Garut', null,
      'Gunung Cikuray berada di Kabupaten Garut, Jawa Barat. Ketinggian menunggu rekonsiliasi sumber resmi.',
      'draft'::public.mountain_status
    ),
    (
      'Gunung Papandayan', 'gunung-papandayan', 'Jawa Barat',
      'Garut', null,
      'Gunung api di Kecamatan Cisurupan, Kabupaten Garut. Ketinggian menunggu rekonsiliasi sumber pemerintah.',
      'draft'::public.mountain_status
    ),
    (
      'Gunung Galunggung', 'gunung-galunggung', 'Jawa Barat',
      'Tasikmalaya, Garut', null,
      'Gunung api di wilayah Kabupaten Tasikmalaya dan Garut. Ketinggian menunggu rekonsiliasi sumber pemerintah.',
      'draft'::public.mountain_status
    )
), inserted as (
  insert into public.mountains
    (name, slug, province, regency, elevation_m, description, cover_image_path, status)
  select
    seed.name, seed.slug, seed.province, seed.regency, seed.elevation_m,
    seed.description, null, seed.status
  from seed
  where not exists (
    select 1 from public.mountains as existing where existing.slug = seed.slug
  )
  returning slug
)
select count(*) as mountains_inserted from inserted;

with source_seed(slug, source_name, source_url, notes) as (
  values
    ('gunung-ciremai', 'Balai Taman Nasional Gunung Ciremai — Protap Pendakian TNGC',
      'https://tngciremai.menlhk.go.id/wp-content/uploads/2020/08/Protap-Pendakian-TNGC_Final.pdf',
      'Sumber resmi untuk lokasi kawasan Ciremai di Kuningan dan Majalengka; dipadukan dengan laporan Badan Geologi ESDM untuk cakupan administratif dan angka elevasi.'),
    ('gunung-ciremai', 'Badan Geologi, Kementerian ESDM — Evaluasi Aktivitas G. Ciremai April 2025',
      'https://tngciremai.menlhk.go.id/wp-content/uploads/2025/05/701-evaluasi-aktivitas-vulkanik-G.-Ciremai-tingkat-aktivitas-Level-I-Normal-periode-Bulan-April-2025.pdf',
      'Mendukung cakupan administratif Kuningan, Majalengka, dan Cirebon, Jawa Barat.'),
    ('gunung-gede', 'Balai Taman Nasional Gunung Gede Pangrango — Peta Pendakian TNGGP',
      'https://gedepangrango.org/booking.gedepangrango.org/asset-booking/peta-pendakian-tnggp.pdf',
      'Peta resmi mencantumkan Puncak Gunung Gede 2.958 m dpl; kolom kabupaten dibiarkan kosong karena peta puncak yang diperiksa tidak memastikan kabupaten summit.'),
    ('gunung-pangrango', 'Balai Taman Nasional Gunung Gede Pangrango — Peta Pendakian TNGGP',
      'https://gedepangrango.org/booking.gedepangrango.org/asset-booking/peta-pendakian-tnggp.pdf',
      'Peta resmi mencantumkan Puncak Gunung Pangrango 3.019 m dpl; kolom kabupaten dibiarkan kosong karena peta puncak yang diperiksa tidak memastikan kabupaten summit.'),
    ('gunung-cikuray', 'Pemerintah Kabupaten Garut — Topografi',
      'https://www.garutkab.go.id/page/topografi',
      'Lokasi Garut terkonfirmasi. Elevasi dibiarkan NULL dan status draft: Pemkab Garut mencantumkan 2.821 m, sedangkan publikasi Badan Geologi mencantumkan 2.818 m.'),
    ('gunung-cikuray', 'Badan Geologi — Taman Bumi Mooi Garoet',
      'https://badangeologi.id/storage/publikasi/8MSVNh8DaLkfQIVNAVSE7OD9BtBPGRJUPc1A18OH.pdf',
      'Sumber pembanding yang mencantumkan 2.818 m; elevasi menunggu keputusan sumber otoritatif yang dipakai.'),
    ('gunung-papandayan', 'BPBD Kabupaten Garut — Press Release Hasil Pemantauan Kawah Papandayan',
      'https://infolaras.garutkab.go.id/press-release-hasil-pemantauan-kawah-g-papandayan/',
      'Mengonfirmasi lokasi Kecamatan Cisurupan, Kabupaten Garut dan angka 2.665 m. Status draft dan elevation_m NULL karena halaman topografi Pemkab Garut mencantumkan angka berbeda 2.622 m.'),
    ('gunung-papandayan', 'Pemerintah Kabupaten Garut — Topografi',
      'https://www.garutkab.go.id/page/topografi',
      'Mencantumkan 2.622 m; konflik dengan rilis BPBD Garut 2.665 m perlu direkonsiliasi sebelum elevasi dipublikasikan.'),
    ('gunung-galunggung', 'Badan Geologi — Baseline Kegunungapian Indonesia: Galunggung',
      'https://perpustakaan.bnpb.go.id/inlislite/uploaded_files/temporary/DigitalCollection/NDk1MGRjMjIwNGZiNjg0NTY1OTk3N2Y5NjM4ODJhZGYxYThiZmM5NA%3D%3D.pdf',
      'Mencantumkan wilayah administratif Tasikmalaya dan Garut serta elevasi 2.168 m; elevasi tidak dimasukkan karena sumber resmi pemerintah lain mencantumkan 2.167 m.'),
    ('gunung-galunggung', 'Pemerintah Kabupaten Tasikmalaya — Perda Nomor 13 Tahun 2003',
      'https://peraturan.bpk.go.id/Download/317649/PERDA%20NOMOR%2013%20TAHUN%202003.pdf',
      'Mencantumkan Gunung Galunggung di Kabupaten Tasikmalaya dan angka 2.167 m; konflik elevasi dengan Badan Geologi menunggu rekonsiliasi.')
), inserted as (
  insert into public.mountain_sources (mountain_id, source_name, source_url, notes)
  select mountain.id, source_seed.source_name, source_seed.source_url, source_seed.notes
  from source_seed
  join public.mountains as mountain on mountain.slug = source_seed.slug
  where not exists (
    select 1
    from public.mountain_sources as existing
    where existing.mountain_id = mountain.id
      and existing.source_name = source_seed.source_name
      and existing.source_url is not distinct from source_seed.source_url
  )
  returning id
)
select count(*) as sources_inserted from inserted;
