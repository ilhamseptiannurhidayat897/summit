-- PROPOSAL ONLY — run after owner approval.
-- Fill empty covers only; preserve any image already supplied for a mountain.
-- Add image credit/source rows only when the selected cover URL is in use.

with cover_seed(slug, cover_url, source_name, source_url, notes) as (
  values
    (
      'gunung-ciremai',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Mount_Ciremai,_West_Java,_Indonesia.jpg?width=1600',
      'Foto: 26Isabella',
      'https://commons.wikimedia.org/wiki/File:Mount_Ciremai,_West_Java,_Indonesia.jpg',
      'Mount Ciremai dari Cirebon. Kredit 26Isabella. CC BY-SA 4.0; tampilan SUMMIT memakai crop responsif.'
    ),
    (
      'gunung-gede',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Gunung_Gede,_Puncak,_Bogor.jpg?width=1600',
      'Foto: Jones Averino',
      'https://commons.wikimedia.org/wiki/File:Gunung_Gede,_Puncak,_Bogor.jpg',
      'Gunung Gede, Puncak, Bogor. Kredit Jones Averino. CC BY-SA 4.0; tampilan SUMMIT memakai crop responsif.'
    ),
    (
      'gunung-pangrango',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Gunung_Pangrango_Terlihat_Dari_Puncak_Gunung_Gede_di_Taman_Nasional_Gunung_Gede_Pangrango.jpg?width=1600',
      'Foto: Lo2asinamura',
      'https://commons.wikimedia.org/wiki/File:Gunung_Pangrango_Terlihat_Dari_Puncak_Gunung_Gede_di_Taman_Nasional_Gunung_Gede_Pangrango.jpg',
      'Gunung Pangrango terlihat dari Puncak Gunung Gede. Kredit Lo2asinamura. CC BY-SA 4.0; tampilan SUMMIT memakai crop responsif.'
    ),
    (
      'gunung-cikuray',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Gunung_Cikuray_2025.jpg?width=1600',
      'Foto: Raffaelsatrya',
      'https://commons.wikimedia.org/wiki/File:Gunung_Cikuray_2025.jpg',
      'Gunung Cikuray. Kredit Raffaelsatrya. CC0 1.0; tampilan SUMMIT memakai crop responsif.'
    ),
    (
      'gunung-papandayan',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Panorama_Gunung_Papandayan.jpg?width=1600',
      'Foto: Dadi Hernada12',
      'https://commons.wikimedia.org/wiki/File:Panorama_Gunung_Papandayan.jpg',
      'Panorama Gunung Papandayan. Kredit Dadi Hernada12. CC BY-SA 4.0; tampilan SUMMIT memakai crop responsif.'
    ),
    (
      'gunung-galunggung',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Gunung_Galunggung,_Kabupaten_Tasikmalaya.jpg?width=1600',
      'Foto: Jaka firman purnama',
      'https://commons.wikimedia.org/wiki/File:Gunung_Galunggung,_Kabupaten_Tasikmalaya.jpg',
      'Gunung Galunggung, Kabupaten Tasikmalaya. Kredit Jaka firman purnama. CC0 1.0; tampilan SUMMIT memakai crop responsif.'
    )
), updated as (
  update public.mountains as mountain
  set cover_image_path = cover_seed.cover_url,
      updated_at = now()
  from cover_seed
  where mountain.slug = cover_seed.slug
    and nullif(trim(mountain.cover_image_path), '') is null
  returning mountain.slug
)
select count(*)::integer as covers_added from updated;

with cover_seed(slug, cover_url, source_name, source_url, notes) as (
  values
    ('gunung-ciremai',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Mount_Ciremai,_West_Java,_Indonesia.jpg?width=1600',
      'Foto: 26Isabella', 'https://commons.wikimedia.org/wiki/File:Mount_Ciremai,_West_Java,_Indonesia.jpg',
      'Mount Ciremai dari Cirebon. Kredit 26Isabella. CC BY-SA 4.0; tampilan SUMMIT memakai crop responsif.'),
    ('gunung-gede',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Gunung_Gede,_Puncak,_Bogor.jpg?width=1600',
      'Foto: Jones Averino', 'https://commons.wikimedia.org/wiki/File:Gunung_Gede,_Puncak,_Bogor.jpg',
      'Gunung Gede, Puncak, Bogor. Kredit Jones Averino. CC BY-SA 4.0; tampilan SUMMIT memakai crop responsif.'),
    ('gunung-pangrango',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Gunung_Pangrango_Terlihat_Dari_Puncak_Gunung_Gede_di_Taman_Nasional_Gunung_Gede_Pangrango.jpg?width=1600',
      'Foto: Lo2asinamura', 'https://commons.wikimedia.org/wiki/File:Gunung_Pangrango_Terlihat_Dari_Puncak_Gunung_Gede_di_Taman_Nasional_Gunung_Gede_Pangrango.jpg',
      'Gunung Pangrango terlihat dari Puncak Gunung Gede. Kredit Lo2asinamura. CC BY-SA 4.0; tampilan SUMMIT memakai crop responsif.'),
    ('gunung-cikuray',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Gunung_Cikuray_2025.jpg?width=1600',
      'Foto: Raffaelsatrya', 'https://commons.wikimedia.org/wiki/File:Gunung_Cikuray_2025.jpg',
      'Gunung Cikuray. Kredit Raffaelsatrya. CC0 1.0; tampilan SUMMIT memakai crop responsif.'),
    ('gunung-papandayan',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Panorama_Gunung_Papandayan.jpg?width=1600',
      'Foto: Dadi Hernada12', 'https://commons.wikimedia.org/wiki/File:Panorama_Gunung_Papandayan.jpg',
      'Panorama Gunung Papandayan. Kredit Dadi Hernada12. CC BY-SA 4.0; tampilan SUMMIT memakai crop responsif.'),
    ('gunung-galunggung',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Gunung_Galunggung,_Kabupaten_Tasikmalaya.jpg?width=1600',
      'Foto: Jaka firman purnama', 'https://commons.wikimedia.org/wiki/File:Gunung_Galunggung,_Kabupaten_Tasikmalaya.jpg',
      'Gunung Galunggung, Kabupaten Tasikmalaya. Kredit Jaka firman purnama. CC0 1.0; tampilan SUMMIT memakai crop responsif.')
), inserted as (
  insert into public.mountain_sources (mountain_id, source_name, source_url, notes)
  select mountain.id, cover_seed.source_name, cover_seed.source_url, cover_seed.notes
  from cover_seed
  join public.mountains as mountain
    on mountain.slug = cover_seed.slug
   and mountain.cover_image_path = cover_seed.cover_url
  where not exists (
    select 1
    from public.mountain_sources as existing
    where existing.mountain_id = mountain.id
      and existing.source_name = cover_seed.source_name
      and existing.source_url = cover_seed.source_url
  )
  returning id
)
select count(*)::integer as photo_sources_added from inserted;
