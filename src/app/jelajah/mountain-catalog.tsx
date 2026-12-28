"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type Mountain = {
  id: string;
  name: string;
  slug: string;
  province: string | null;
  regency: string | null;
  elevation_m: number | null;
  description: string | null;
  cover_image_path: string | null;
  mountain_sources?: Array<{ source_name: string; source_url: string | null; notes: string | null }>;
};

export function MountainCatalog({ mountains }: { mountains: Mountain[] }) {
  const [query, setQuery] = useState("");
  const [province, setProvince] = useState("Semua wilayah");
  const [sort, setSort] = useState("name");

  const provinces = useMemo(
    () => Array.from(new Set(mountains.map((mountain) => mountain.province).filter((value): value is string => Boolean(value)))).sort((a, b) => a.localeCompare(b, "id")),
    [mountains],
  );

  const visibleMountains = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("id");
    const filtered = mountains.filter((mountain) => {
      const matchesQuery = !normalizedQuery || [mountain.name, mountain.province, mountain.regency]
        .some((value) => value?.toLocaleLowerCase("id").includes(normalizedQuery));
      const matchesProvince = province === "Semua wilayah" || mountain.province === province;
      return matchesQuery && matchesProvince;
    });

    return filtered.sort((a, b) => sort === "elevation"
      ? (b.elevation_m ?? -1) - (a.elevation_m ?? -1)
      : a.name.localeCompare(b.name, "id"));
  }, [mountains, province, query, sort]);

  return (
      <section className="catalog-content" aria-labelledby="catalog-title">
        <p className="auth-eyebrow">Temukan perjalanan berikutnya</p>
        <div className="catalog-heading-row">
          <div>
            <h1 id="catalog-title">Jelajahi Gunung</h1>
            <p className="catalog-description">Temukan gunung berdasarkan wilayah.</p>
          </div>
          <span className="catalog-count">{visibleMountains.length} destinasi</span>
        </div>

        <div className="catalog-search-row">
          <div className="catalog-search-box">
            <span aria-hidden="true">⌕</span>
            <input
              id="mountain-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama gunung atau lokasi..."
              aria-label="Cari nama gunung, provinsi, atau kabupaten"
            />
            {query && <button type="button" aria-label="Hapus pencarian" onClick={() => setQuery("")}>×</button>}
          </div>
          <label className="sr-only" htmlFor="catalog-sort">Urutkan gunung</label>
          <select className="catalog-sort" id="catalog-sort" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="name">Nama A–Z</option>
            <option value="elevation">Ketinggian tertinggi</option>
          </select>
        </div>

        <div className="province-chips" role="group" aria-label="Filter wilayah">
          {["Semua wilayah", ...provinces].map((item) => (
            <button key={item} type="button" aria-pressed={province === item} className={province === item ? "province-chip is-active" : "province-chip"} onClick={() => setProvince(item)}>
              {item === "Semua wilayah" ? "Semua" : item}
            </button>
          ))}
        </div>

        <div className="catalog-results-heading">
          <div><strong>Gunung ditemukan</strong><span>{visibleMountains.length} destinasi</span></div>
        </div>

        {visibleMountains.length === 0 ? (
          <div className="catalog-empty" role="status">
            <span className="catalog-empty-mark" aria-hidden="true">△</span>
            <h2>{mountains.length === 0 ? "Belum ada data yang dapat ditampilkan" : "Gunung tidak ditemukan"}</h2>
            <p>{mountains.length === 0 ? "Belum ada destinasi berstatus publik yang dapat ditampilkan untuk akun ini." : "Coba kata pencarian atau wilayah lain."}</p>
            {mountains.length > 0 && <button className="text-button" type="button" onClick={() => { setQuery(""); setProvince("Semua wilayah"); }}>Hapus pencarian</button>}
          </div>
        ) : (
          <ul className="mountain-grid" aria-label="Daftar gunung">
            {visibleMountains.map((mountain, index) => (
              <li className={index === 0 ? "mountain-card is-featured" : "mountain-card"} key={mountain.id}>
                <div className="mountain-card-link">
                  <div className="mountain-card-art">
                    <Link className="mountain-card-image-link" href={`/gunung/${encodeURIComponent(mountain.slug)}`} aria-label={`Lihat detail ${mountain.name}`}>
                    {isHttpUrl(mountain.cover_image_path) ? (
                      // eslint-disable-next-line @next/next/no-img-element -- Avoid server-side fetching of administrator-provided external photo URLs.
                      <img src={mountain.cover_image_path} alt="" />
                    ) : <MountainArtwork />}
                    <span className="mountain-photo-label">{mountain.province ?? "Lokasi belum dicatat"}</span>
                    </Link>
                    {getPhotoCredit(mountain.mountain_sources) && <PhotoCredit source={getPhotoCredit(mountain.mountain_sources)!} />}
                  </div>
                  <Link className="mountain-card-content" href={`/gunung/${encodeURIComponent(mountain.slug)}`}>
                    <p className="mountain-location">{[mountain.regency, mountain.province].filter(Boolean).join(", ") || "Lokasi belum dicatat"}</p>
                    <h2>{mountain.name}</h2>
                    <div className="mountain-card-footer">
                      <span>{mountain.elevation_m ? `${mountain.elevation_m.toLocaleString("id-ID")} mdpl` : "Elevasi belum diverifikasi"}</span>
                      <span aria-hidden="true">↗</span>
                    </div>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
  );
}

function MountainArtwork() {
  return (
    <svg viewBox="0 0 520 210" preserveAspectRatio="xMidYMid slice" fill="none">
      <path fill="#171d19" d="M0 0h520v210H0z" />
      <circle cx="394" cy="56" r="26" fill="#D6A45F" fillOpacity=".55" />
      <path d="M0 176 117 47l70 84 88-107 117 151 54-62 74 63H0Z" fill="#202923" />
      <path d="m165 176 110-152 117 152H165Z" fill="#171D19" />
      <path d="m250 57 25-33 27 39-26-9-9 12-17-9Z" fill="#737F76" />
      <path d="M0 176h520v34H0z" fill="#111613" />
    </svg>
  );
}

function isHttpUrl(value: string | null): value is string {
  return Boolean(value && /^https?:\/\//i.test(value));
}

function getPhotoCredit(sources: Mountain["mountain_sources"]) {
  return sources?.find((source) => source.source_name.startsWith("Foto:")) ?? null;
}

function PhotoCredit({ source }: { source: NonNullable<Mountain["mountain_sources"]>[number] }) {
  if (!source.source_url || !/^https?:\/\//i.test(source.source_url)) return null;
  const license = source.notes?.match(/CC BY-SA [\d.]+|CC0 [\d.]+/)?.[0];
  return <a className="mountain-photo-credit" href={source.source_url} target="_blank" rel="noreferrer">{source.source_name.replace(/^Foto:\s*/, "")} · {license ?? "Sumber"}</a>;
}
