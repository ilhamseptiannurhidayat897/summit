import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MemberShell } from "@/components/member-shell";
import { formatPlanDateRange, getPlanStatusLabel } from "@/lib/plans";
import { formatJournalDate } from "@/lib/journals";
import { createClient } from "@/lib/supabase/server";

type DashboardMountain = {
  id: string;
  name: string;
  slug: string;
  province: string | null;
  elevation_m: number | null;
  cover_image_path: string | null;
  mountain_sources: Array<{ source_name: string; source_url: string | null; notes: string | null }>;
};

type NextPlan = {
  id: string;
  title: string;
  mountain_id: string;
  start_date: string;
  end_date: string;
  status: string;
};

export default function MemberPage() {
  return (
    <Suspense fallback={<main className="member-loading" role="status">Memuat beranda…</main>}>
      <MemberHome />
    </Suspense>
  );
}

async function MemberHome() {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || typeof userId !== "string") redirect("/masuk");

  const { data: roles, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);
  if (roleError || !roles?.some(({ role }) => role === "member" || role === "admin")) redirect("/status-akun");
  if (roles.some(({ role }) => role === "admin")) redirect("/admin/anggota");

  const [
    { data: profile },
    { data: mountainRows, error: mountainError },
    { data: planReady, error: planReadyError },
    { data: collabReady, error: collabError },
    { data: latestJournal },
  ] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", userId).maybeSingle(),
    supabase.from("mountains").select("id,name,slug,province,elevation_m,cover_image_path,mountain_sources(source_name,source_url,notes)").eq("status", "published").order("name").limit(3),
    supabase.rpc("summit_plan_access_ready"),
    supabase.rpc("summit_plan_collaboration_ready"),
    supabase.from("hiking_journals").select("id,title,entry_date").eq("user_id", userId).order("entry_date", { ascending: false }).limit(1).maybeSingle(),
  ]);

  const displayName = profile?.display_name?.trim().split(/\s+/)[0] || "Pendaki";
  const mountains = (mountainRows ?? []) as DashboardMountain[];

  let nextPlan: NextPlan | null = null;
  let nextPlanMountainName: string | null = null;
  if (!planReadyError && planReady === true) {
    const { data: planRow } = await supabase
      .from("hiking_plans")
      .select("id,title,mountain_id,start_date,end_date,status")
      .in("status", ["planning", "ongoing"])
      .order("start_date", { ascending: true })
      .limit(1)
      .maybeSingle();
    nextPlan = (planRow as NextPlan | null) ?? null;

    if (nextPlan) {
      const matched = mountains.find((m) => m.id === nextPlan?.mountain_id);
      if (matched) {
        nextPlanMountainName = matched.name;
      } else {
        const { data: planMountain } = await supabase
          .from("mountains")
          .select("name")
          .eq("id", nextPlan.mountain_id)
          .maybeSingle();
        nextPlanMountainName = planMountain?.name ?? null;
      }
    }
  }
  const canOpenPlanDetail = !collabError && collabReady === true;
  const visualMountain = nextPlan
    ? mountains.find((mountain) => mountain.id === nextPlan.mountain_id)
    : mountains[0];

  return (
    <MemberShell active="beranda">
      <section className="member-greeting">
        <p className="auth-eyebrow">Ruang pendakianmu</p>
        <h1>Selamat datang, {displayName}.</h1>
        <p>Sudah siap untuk petualangan berikutnya?</p>
      </section>

      <section className="dashboard-feature-grid" aria-label="Ringkasan pendakian dan cuaca">
        <article className="dashboard-panel next-hike-panel">
          {visualMountain && isHttpUrl(visualMountain.cover_image_path) && (
            <div className="dashboard-hero-image" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element -- Uses the same administrator-provided image URL as the catalog cards. */}
              <img src={visualMountain.cover_image_path!} alt="" />
            </div>
          )}
          <p className="auth-eyebrow">Pendakian berikutnya</p>
          {nextPlan ? (
            <>
              <h2>{nextPlan.title}</h2>
              <p>
                {nextPlanMountainName ?? "Gunung"} · {formatPlanDateRange(nextPlan.start_date, nextPlan.end_date)} · {getPlanStatusLabel(nextPlan.status)}
              </p>
              <Link
                className="dashboard-primary-link"
                href={canOpenPlanDetail ? `/rencana/${nextPlan.id}` : "/rencana"}
              >
                Lihat rencana <span aria-hidden="true">↗</span>
              </Link>
            </>
          ) : (
            <>
              <h2>Rencanakan perjalananmu</h2>
              <p>Gunung yang kamu pilih dan rencana pendakian akan muncul di bagian ini.</p>
              <Link className="dashboard-primary-link" href="/jelajah">Jelajahi gunung <span aria-hidden="true">↗</span></Link>
            </>
          )}
          {visualMountain && getPhotoCredit(visualMountain.mountain_sources) && (
            <PhotoCredit source={getPhotoCredit(visualMountain.mountain_sources)!} />
          )}
        </article>

        <article className="dashboard-panel weather-panel">
          <div className="weather-heading"><span className="weather-mark" aria-hidden="true">☼</span><div><p className="auth-eyebrow">Cuaca gunung</p><h2>Periksa sebelum berangkat</h2></div></div>
          <p>Informasi cuaca akan ditampilkan setelah sumber dan waktu pembaruan tersedia.</p>
          <span className="weather-source-note">Tidak ada data cuaca real-time yang ditampilkan.</span>
        </article>
      </section>

      <section className="quick-actions" aria-labelledby="quick-actions-title">
        <h2 id="quick-actions-title">Aksi cepat</h2>
        <div className="quick-action-grid">
          <Link href="/jelajah"><span aria-hidden="true">⌕</span><span>Cari Gunung</span></Link>
          <Link href="/rencana"><span aria-hidden="true">↗</span><span>Buat Rencana</span></Link>
          <Link href="/peta"><span aria-hidden="true">⌖</span><span>Rute GPX</span></Link>
          <Link href="/jurnal"><span aria-hidden="true">▤</span><span>Jurnal Saya</span></Link>
        </div>
      </section>

      <section className="dashboard-section" aria-labelledby="dashboard-mountains-title">
        <div className="dashboard-section-heading"><div><h2 id="dashboard-mountains-title">Jelajahi gunung</h2><p>Temukan destinasi dari katalog resmi SUMMIT.</p></div><Link href="/jelajah">Lihat semua <span aria-hidden="true">↗</span></Link></div>
        {mountainError ? (
          <p className="dashboard-empty">Katalog gunung tidak dapat dimuat saat ini. Coba kembali nanti.</p>
        ) : mountains.length === 0 ? (
          <p className="dashboard-empty">Belum ada destinasi yang dapat ditampilkan.</p>
        ) : (
          <ul className="dashboard-mountain-grid">
            {mountains.map((mountain) => (
              <li className="dashboard-mountain-card" key={mountain.id}>
                  <div className="dashboard-mountain-art">
                    <Link className="dashboard-mountain-image-link" href={`/gunung/${encodeURIComponent(mountain.slug)}`} aria-label={`Lihat detail ${mountain.name}`}>
                    {isHttpUrl(mountain.cover_image_path) ? (
                      // eslint-disable-next-line @next/next/no-img-element -- Avoid server-side fetching of administrator-provided external photo URLs.
                      <img src={mountain.cover_image_path} alt="" />
                    ) : <MountainSilhouette />}
                    <span className="mountain-photo-label">{isHttpUrl(mountain.cover_image_path) ? `Foto · ${mountain.province ?? "SUMMIT"}` : `Ilustrasi medan · ${mountain.province ?? "wilayah belum dicatat"}`}</span>
                    </Link>
                    {getPhotoCredit(mountain.mountain_sources) && <PhotoCredit source={getPhotoCredit(mountain.mountain_sources)!} />}
                  </div>
                  <Link className="dashboard-mountain-info" href={`/gunung/${encodeURIComponent(mountain.slug)}`}>
                    <h3>{mountain.name}</h3>
                    <p>{mountain.province || "Wilayah belum dicatat"}</p>
                    <div><span>Ketinggian</span><strong>{mountain.elevation_m ? `${mountain.elevation_m.toLocaleString("id-ID")} mdpl` : "Belum dicatat"}</strong></div>
                  </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="dashboard-section journal-preview" aria-labelledby="journal-preview-title">
        <div className="dashboard-section-heading"><div><h2 id="journal-preview-title">Cerita pendakianmu</h2><p>Catat pengalaman yang ingin kamu kenang.</p></div><Link href="/jurnal">Buka jurnal <span aria-hidden="true">↗</span></Link></div>
        {latestJournal ? <Link className="dashboard-empty journal-empty" href={`/jurnal/${latestJournal.id}`}><span aria-hidden="true">▤</span><div><strong>{latestJournal.title}</strong><p>{formatJournalDate(latestJournal.entry_date)}</p></div></Link> :
          <div className="dashboard-empty journal-empty"><span aria-hidden="true">▤</span><p>Cerita pendakian yang kamu simpan akan tampil di sini.</p></div>}
      </section>
    </MemberShell>
  );
}

function isHttpUrl(value: string | null): value is string {
  return Boolean(value && /^https?:\/\//i.test(value));
}

type PhotoSource = { source_name: string; source_url: string | null; notes: string | null };

function getPhotoCredit(sources: PhotoSource[] | null | undefined) {
  return sources?.find((source) => source.source_name.startsWith("Foto:")) ?? null;
}

function PhotoCredit({ source }: { source: PhotoSource }) {
  if (!source.source_url || !/^https?:\/\//i.test(source.source_url)) return null;
  const license = source.notes?.match(/CC BY-SA [\d.]+|CC0 [\d.]+/)?.[0];
  return <a className="mountain-photo-credit" href={source.source_url} target="_blank" rel="noreferrer">{source.source_name.replace(/^Foto:\s*/, "")} · {license ?? "Sumber"}</a>;
}

function MountainSilhouette() {
  return (
    <svg viewBox="0 0 520 220" preserveAspectRatio="xMidYMid slice" fill="none">
      <path d="M0 202 126 78l69 78 79-128 132 154 48-54 66 74H0Z" fill="#202923" />
      <path d="m150 202 124-174 132 174H150Z" fill="#171D19" />
      <path d="m253 57 21-29 26 37-25-8-8 12-14-12Z" fill="#737F76" />
      <path d="M0 202h520v18H0z" fill="#111613" />
    </svg>
  );
}
