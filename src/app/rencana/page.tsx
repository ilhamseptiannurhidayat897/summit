import { Suspense } from "react";
import Link from "next/link";
import { MemberShell } from "@/components/member-shell";
import {
  formatPlanDateRange,
  getPlanStatusEyebrow,
  getPlanStatusLabel,
  requireSummitMember,
} from "@/lib/plans";
import { createPlanAction } from "./actions";
import { PlanCreateForm } from "./plan-create-form";
import { PlanJoinForm } from "./plan-join-form";

type PlanRow = {
  id: string;
  title: string;
  mountain_id: string;
  route_id: string | null;
  created_by: string;
  start_date: string;
  end_date: string;
  status: string;
  max_members: number;
  join_code: string;
  join_code_enabled?: boolean;
  notes: string | null;
};

type MountainRow = { id: string; name: string; province: string | null };
type RouteRow = { id: string; mountain_id: string; name: string };

export default function PlansPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return (
    <Suspense fallback={<main className="plans-page"><p role="status">Memuat rencana pendakian…</p></main>}>
      <PlansContent searchParams={searchParams} />
    </Suspense>
  );
}

async function PlansContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const [{ status }, { supabase, userId }] = await Promise.all([
    searchParams,
    requireSummitMember(),
  ]);

  const [{ data: ready, error: readinessError }, { data: collabReady, error: collabError }] =
    await Promise.all([
      supabase.rpc("summit_plan_access_ready"),
      supabase.rpc("summit_plan_collaboration_ready"),
    ]);

  const accessReady = !readinessError && ready === true;
  const collaborationReady = !collabError && collabReady === true;
  const devReadinessHint =
    process.env.NODE_ENV === "development"
      ? readinessError
        ? `${readinessError.code ?? "RPC_ERROR"}: ${readinessError.message}`
        : `summit_plan_access_ready() mengembalikan ${String(ready)}`
      : null;

  if (!accessReady) {
    return (
      <MemberShell active="rencana">
        <div className="plans-page">
          <header className="plans-heading">
            <div><p className="auth-eyebrow">Persiapan perjalanan</p><h1>Rencana Pendakian</h1><p>Persiapkan perjalananmu dengan lebih matang.</p></div>
          </header>
          <section className="plans-setup-notice" role="status">
            <span className="plans-notice-icon" aria-hidden="true">↻</span>
            <div>
              <h2>Akses rencana sedang disiapkan</h2>
              <p>RLS sudah aktif pada tabel rencana, tetapi policy akses belum diterapkan. Draf migrasi lokal perlu ditinjau dan dijalankan oleh pemilik project sebelum rencana dapat dibaca atau disimpan.</p>
              {devReadinessHint && <p><code>{devReadinessHint}</code></p>}
            </div>
          </section>
        </div>
      </MemberShell>
    );
  }

  const planSelect = collaborationReady
    ? "id,title,mountain_id,route_id,created_by,start_date,end_date,status,max_members,join_code,join_code_enabled,notes"
    : "id,title,mountain_id,route_id,created_by,start_date,end_date,status,max_members,join_code,notes";

  const [plansResult, mountainsResult, routesResult] = await Promise.all([
    supabase.from("hiking_plans").select(planSelect).order("start_date", { ascending: true }),
    supabase.from("mountains").select("id,name,province").eq("status", "published").order("name", { ascending: true }),
    supabase.from("hiking_routes").select("id,mountain_id,name").eq("status", "published").order("name", { ascending: true }),
  ]);

  const loadError = plansResult.error || mountainsResult.error || routesResult.error;
  const plans = (plansResult.data ?? []) as unknown as PlanRow[];
  const mountains = (mountainsResult.data ?? []) as MountainRow[];
  const routes = (routesResult.data ?? []) as RouteRow[];
  const memberResult = plans.length
    ? await supabase
        .from("plan_members")
        .select("plan_id,user_id,role")
        .eq("status", "active")
        .in("plan_id", plans.map((plan) => plan.id))
    : { data: [], error: null };

  return (
    <MemberShell active="rencana">
      <div className="plans-page">
        <header className="plans-heading">
          <div><p className="auth-eyebrow">Persiapan perjalanan</p><h1>Rencana Pendakian</h1><p>Persiapkan perjalananmu dengan lebih matang.</p></div>
          <a className="plans-primary-button" href="#buat-rencana"><span aria-hidden="true">＋</span> Buat Rencana Baru</a>
        </header>

        {!collaborationReady && (
          <section className="plans-setup-notice" role="status">
            <span className="plans-notice-icon" aria-hidden="true">↻</span>
            <div>
              <h2>Fitur kolaborasi menunggu migrasi tahap 2</h2>
              <p>Gabung kode, detail rencana, kontrol ketua rombongan, dan checklist akan aktif setelah migrasi lokal <code>20261214030000_plan_collaboration.sql</code> dijalankan di Supabase.</p>
            </div>
          </section>
        )}

        {status === "created" && <div className="plans-feedback plans-feedback-success" role="status">Rencana berhasil dibuat dan tersimpan.</div>}
        {status === "left" && <div className="plans-feedback plans-feedback-success" role="status">Kamu telah keluar dari rencana pendakian tersebut.</div>}
        {status === "invalid" && <div className="plans-feedback plans-feedback-error" role="alert">Periksa kembali isian rencana. Tanggal, gunung, atau kapasitas belum valid.</div>}
        {status === "failed" && <div className="plans-feedback plans-feedback-error" role="alert">Rencana belum dapat disimpan. Periksa policy Supabase atau coba kembali.</div>}

        {collaborationReady && (
          <section className="plan-join-card" aria-label="Gabung ke rencana dengan kode">
            <PlanJoinForm />
          </section>
        )}

        {loadError || memberResult.error ? (
          <section className="plans-setup-notice" role="alert"><span className="plans-notice-icon" aria-hidden="true">!</span><div><h2>Rencana belum dapat dimuat</h2><p>Periksa policy RLS untuk rencana dan anggota. Tidak ada data contoh yang ditampilkan.</p></div></section>
        ) : plans.length === 0 ? (
          <section className="plans-empty-state">
            <span className="plans-empty-mark" aria-hidden="true">▲</span>
            <p className="auth-eyebrow">Perjalanan berikutnya dimulai di sini</p>
            <h2>Belum ada rencana pendakian</h2>
            <p>Buat rencana pertama atau masukkan kode rombongan untuk bergabung ke perjalanan temanmu.</p>
            <a className="plans-secondary-button" href="#buat-rencana">Mulai buat rencana</a>
          </section>
        ) : (
          <section className="plans-list" aria-label="Daftar rencana pendakian">
            {plans.map((plan) => {
              const mountain = mountains.find((item) => item.id === plan.mountain_id);
              const route = routes.find((item) => item.id === plan.route_id);
              const members = (memberResult.data ?? []).filter((member) => member.plan_id === plan.id);
              const isLeader = plan.created_by === userId || members.some((m) => m.user_id === userId && m.role === "leader");
              const codeActive = plan.join_code_enabled !== false;

              return (
                <article className="plan-card" key={plan.id}>
                  <div className="plan-card-art" aria-hidden="true"><span>▲</span><i /><b /></div>
                  <div className="plan-card-content">
                    <div className="plan-card-title-row">
                      <div>
                        <p className="auth-eyebrow">{getPlanStatusEyebrow(plan.status)}</p>
                        <h2>{plan.title}</h2>
                        <p className="plan-card-location">
                          {mountain?.name ?? "Gunung"}
                          {mountain?.province ? ` · ${mountain.province}` : ""}
                          {route ? ` · ${route.name}` : ""}
                        </p>
                      </div>
                      <span className="plan-status-pill">{getPlanStatusLabel(plan.status)}</span>
                    </div>

                    <div className="plan-card-facts">
                      <div><span>Tanggal</span><strong>{formatPlanDateRange(plan.start_date, plan.end_date)}</strong></div>
                      <div><span>Anggota</span><strong>{members.length} / {plan.max_members} pendaki</strong></div>
                      <div><span>Jalur</span><strong>{route?.name ?? "Belum dipilih"}</strong></div>
                    </div>

                    {plan.notes && <p className="plan-card-notes">{plan.notes}</p>}

                    {isLeader && (
                      <div className="plan-code">
                        <div>
                          <span>Kode rombongan</span>
                          {collaborationReady && (
                            <small className="plan-code-state">
                              {codeActive ? " · Aktif" : " · Nonaktif"}
                            </small>
                          )}
                        </div>
                        <strong>{plan.join_code}</strong>
                      </div>
                    )}

                    {(collaborationReady || plan.created_by === userId) && (
                      <div className="plan-card-actions">
                        {plan.created_by === userId && <Link className="plans-secondary-button" href={`/rencana/${plan.id}/edit`}>Edit rencana</Link>}
                        {collaborationReady && <Link className="plans-secondary-button" href={`/rencana/${plan.id}`}>
                          {isLeader ? "Kelola & Checklist" : "Lihat Detail & Checklist"}
                        </Link>}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}

        <section className="plans-create-section" id="buat-rencana">
          <div className="plans-section-heading"><div><p className="auth-eyebrow">Mulai dari hal mendasar</p><h2>Buat rencana baru</h2><p>Informasi dapat dilengkapi bersama rombongan setelah rencana tersimpan.</p></div></div>
          {mountains.length === 0 ? <p className="plans-inline-notice">Belum ada gunung berstatus terverifikasi yang bisa dipilih.</p> : <PlanCreateForm mountains={mountains} routes={routes} action={createPlanAction} />}
        </section>
        <aside className="plans-source-note"><strong>Cuaca dan GPX</strong><span>Prakiraan cuaca dan file GPX akan ditampilkan setelah sumber cuaca serta alur unggah GPX tersedia. Tidak ada data contoh yang digunakan.</span></aside>
      </div>
    </MemberShell>
  );
}
