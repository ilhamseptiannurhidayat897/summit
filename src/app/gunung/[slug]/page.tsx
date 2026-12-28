import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { MemberShell } from "@/components/member-shell";
import { createClient } from "@/lib/supabase/server";

type PageProps = { params: Promise<{ slug: string }> };
type HikingRoute = {
  id: string;
  name: string;
  basecamp_name: string | null;
  basecamp_address: string | null;
  distance_km: number | null;
  estimated_duration_hours: number | null;
  description: string | null;
  verified_at: string | null;
};
type MountainSource = {
  id: string;
  source_name: string;
  source_url: string | null;
  notes: string | null;
  verified_at: string | null;
};

export default function MountainDetailPage(props: PageProps) {
  return (
    <Suspense fallback={<main className="catalog-page"><p role="status">Memuat informasi gunung…</p></main>}>
      <MountainDetail {...props} />
    </Suspense>
  );
}

async function MountainDetail({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || typeof userId !== "string") redirect("/masuk");

  const { data: roles, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);
  if (roleError || !roles?.some(({ role }) => role === "admin" || role === "member")) redirect("/status-akun");

  const { data: mountain, error: mountainError } = await supabase
    .from("mountains")
    .select("id,name,slug,province,regency,elevation_m,latitude,longitude,description,cover_image_path")
    .eq("slug", slug)
    .maybeSingle();

  if (mountainError) {
    return <DetailNotice title="Informasi belum tersedia" detail="Data gunung tidak dapat dimuat saat ini. Silakan coba kembali nanti." />;
  }
  if (!mountain) notFound();

  const [{ data: routeData, error: routeError }, { data: sourceData, error: sourceError }] = await Promise.all([
    supabase
      .from("hiking_routes")
      .select("id,name,basecamp_name,basecamp_address,distance_km,estimated_duration_hours,description,verified_at")
      .eq("mountain_id", mountain.id)
      .order("name", { ascending: true }),
    supabase
      .from("mountain_sources")
      .select("id,source_name,source_url,notes,verified_at")
      .eq("mountain_id", mountain.id)
      .order("source_name", { ascending: true }),
  ]);

  if (routeError || sourceError) {
    return <DetailNotice title="Informasi belum lengkap" detail="Data jalur atau sumber tidak dapat dimuat saat ini. Silakan coba kembali nanti." />;
  }

  const routes = (routeData ?? []) as HikingRoute[];
  const sources = (sourceData ?? []) as MountainSource[];
  const photoCredit = sources.find((source) => source.source_name.startsWith("Foto:"));

  return (
    <MemberShell active="jelajah">
      <article className="mountain-detail">
        <Link className="mountain-back-link" href="/jelajah">← Kembali ke jelajah</Link>
        <div className="mountain-detail-cover">
          {isHttpSource(mountain.cover_image_path) ? (
            // eslint-disable-next-line @next/next/no-img-element -- Avoid server-side fetching of administrator-provided external photo URLs.
            <img src={mountain.cover_image_path} alt={`Pemandangan ${mountain.name}`} />
          ) : <DetailMountainSilhouette />}
          <div className="mountain-detail-cover-copy">
            <span className="mountain-photo-label">{isHttpSource(mountain.cover_image_path) ? "Foto sampul · katalog SUMMIT" : "Ilustrasi medan · katalog SUMMIT"}</span>
            <h1>{mountain.name}</h1>
            <p>{[mountain.regency, mountain.province].filter(Boolean).join(", ") || "Lokasi belum dicatat"}</p>
          </div>
          {photoCredit && isSafeSourceUrl(photoCredit.source_url) && (
            <a className="mountain-photo-credit" href={photoCredit.source_url} target="_blank" rel="noreferrer">
              {photoCredit.source_name.replace(/^Foto:\s*/, "")} · {photoCredit.notes?.match(/CC BY-SA [\d.]+|CC0 [\d.]+/)?.[0] ?? "Sumber foto"}
            </a>
          )}
        </div>
        <p className="auth-eyebrow">Informasi gunung</p>

        <dl className="mountain-facts">
          <div><dt>Ketinggian</dt><dd>{mountain.elevation_m ? `${mountain.elevation_m.toLocaleString("id-ID")} mdpl` : "Belum dicatat"}</dd></div>
          <div><dt>Koordinat</dt><dd>{mountain.latitude != null && mountain.longitude != null ? `${mountain.latitude}, ${mountain.longitude}` : "Belum tersedia"}</dd></div>
        </dl>

        {mountain.description && <section className="mountain-detail-section"><h2>Tentang gunung ini</h2><p>{mountain.description}</p></section>}

        <section className="mountain-detail-section" aria-labelledby="routes-title">
          <div className="detail-section-heading"><div><p className="auth-eyebrow">Pilihan perjalanan</p><h2 id="routes-title">Jalur pendakian</h2></div><span>{routes.length} jalur</span></div>
          {routes.length === 0 ? <p className="detail-empty">Belum ada informasi jalur yang dapat ditampilkan.</p> : (
            <ul className="route-list">
              {routes.map((route) => (
                <li className="route-item" key={route.id}>
                  <h3>{route.name}</h3>
                  {route.description && <p>{route.description}</p>}
                  <dl className="route-facts">
                    {route.basecamp_name && <div><dt>Basecamp</dt><dd>{route.basecamp_name}</dd></div>}
                    {route.distance_km != null && <div><dt>Jarak</dt><dd>{route.distance_km.toLocaleString("id-ID")} km</dd></div>}
                    {route.estimated_duration_hours != null && <div><dt>Estimasi durasi</dt><dd>{route.estimated_duration_hours.toLocaleString("id-ID")} jam</dd></div>}
                  </dl>
                  {route.basecamp_address && <p className="route-address">Alamat basecamp: {route.basecamp_address}</p>}
                  {route.verified_at && <p className="verified-note">Diverifikasi {new Date(route.verified_at).toLocaleDateString("id-ID", { dateStyle: "long" })}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mountain-detail-section" aria-labelledby="sources-title">
          <div className="detail-section-heading"><div><p className="auth-eyebrow">Transparansi informasi</p><h2 id="sources-title">Sumber informasi</h2></div><span>{sources.length} sumber</span></div>
          {sources.length === 0 ? <p className="detail-empty">Sumber verifikasi belum dicatat.</p> : (
            <ul className="source-list">
              {sources.map((source) => (
                <li key={source.id}>
                  <div>
                    <h3>{source.source_name}</h3>
                    {source.notes && <p>{source.notes}</p>}
                    {source.verified_at && <p className="verified-note">Diverifikasi {new Date(source.verified_at).toLocaleDateString("id-ID", { dateStyle: "long" })}</p>}
                  </div>
                  {isSafeSourceUrl(source.source_url) && <a className="source-link" href={source.source_url} target="_blank" rel="noreferrer">Buka sumber ↗</a>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </article>
    </MemberShell>
  );
}

function isSafeSourceUrl(value: string | null): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function isHttpSource(value: string | null): value is string {
  return Boolean(value && /^https?:\/\//i.test(value));
}

function DetailMountainSilhouette() {
  return <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMid slice" fill="none"><path d="m0 380 245-230 150 145 200-230 210 245 125-120 270 190H0Z" fill="#202923"/><path d="m400 380 195-315 210 315H400Z" fill="#171D19"/><path d="m555 100 40-35 39 49-39-8-14 20-26-26Z" fill="#737F76"/><path d="M0 380h1200v60H0z" fill="#111613"/></svg>;
}

function DetailNotice({ title, detail }: { title: string; detail: string }) {
  return (
    <MemberShell active="jelajah">
      <section className="catalog-empty"><h1>{title}</h1><p>{detail}</p><Link className="back-link" href="/jelajah">Kembali ke katalog</Link></section>
    </MemberShell>
  );
}
