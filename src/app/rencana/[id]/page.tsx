import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MemberShell } from "@/components/member-shell";
import {
  PLAN_STATUS_LABELS,
  formatPlanDateRange,
  getPlanStatusEyebrow,
  getPlanStatusLabel,
  requireSummitMember,
  uuidPattern,
  type PlanStatus,
} from "@/lib/plans";
import {
  addChecklistItemAction,
  deleteChecklistItemAction,
  leavePlanAction,
  removePlanMemberAction,
  rotateJoinCodeAction,
  toggleChecklistItemAction,
  toggleJoinCodeAction,
  updatePlanStatusAction,
} from "./actions";

type PlanDetailRow = {
  id: string;
  title: string;
  mountain_id: string;
  route_id: string | null;
  created_by: string;
  start_date: string;
  end_date: string;
  status: PlanStatus;
  max_members: number;
  join_code: string;
  join_code_enabled: boolean;
  notes: string | null;
};

type PlanMemberProfileRow = {
  id: string;
  plan_id: string;
  user_id: string;
  role: "leader" | "member";
  status: "active" | "left";
  joined_at: string;
  display_name: string | null;
  username: string | null;
};

type ChecklistItemRow = {
  id: string;
  title: string;
  category: string | null;
  is_completed: boolean;
  completed_by: string | null;
  completed_at: string | null;
  created_at: string;
};

const STATUS_FEEDBACK: Record<string, string> = {
  joined: "Kamu berhasil bergabung ke rencana pendakian ini.",
  already_member: "Kamu sudah terdaftar sebagai anggota aktif pada rencana ini.",
  "status-updated": "Status persiapan rencana berhasil diperbarui.",
  "code-toggled": "Status keaktifan kode rombongan berhasil diperbarui.",
  "code-rotated": "Kode rombongan berhasil diganti dengan kode baru.",
  "member-removed": "Anggota berhasil dikeluarkan dari rombongan.",
  "checklist-added": "Item checklist berhasil ditambahkan.",
  updated: "Perubahan rencana berhasil disimpan.",
};

const ERROR_FEEDBACK: Record<string, string> = {
  invalid: "Permintaan tidak valid. Periksa kembali isian Anda.",
  "checklist-invalid": "Nama item checklist wajib diisi (maksimal 120 karakter).",
  action: "Perubahan belum dapat disimpan. Periksa izin akses atau coba kembali.",
};

const CHECKLIST_CATEGORIES = [
  "Perlengkapan Pribadi",
  "Perlengkapan Kelompok",
  "Administrasi",
  "Lainnya",
];

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string; error?: string }>;
};

export default function PlanDetailPage(props: PageProps) {
  return (
    <Suspense fallback={<main className="plans-page"><p role="status">Memuat detail rencana…</p></main>}>
      <PlanDetailContent {...props} />
    </Suspense>
  );
}

async function PlanDetailContent({ params, searchParams }: PageProps) {
  const [{ id }, query, { supabase, userId }] = await Promise.all([
    params,
    searchParams,
    requireSummitMember(),
  ]);

  if (!uuidPattern.test(id)) notFound();

  const { data: collabReady, error: collabError } = await supabase.rpc(
    "summit_plan_collaboration_ready",
  );
  if (collabError || collabReady !== true) {
    return (
      <MemberShell active="rencana">
        <div className="plans-page">
          <Link className="mountain-back-link" href="/rencana">← Kembali ke daftar rencana</Link>
          <section className="plans-setup-notice" role="status">
            <span className="plans-notice-icon" aria-hidden="true">↻</span>
            <div>
              <h2>Detail rencana menunggu migrasi tahap 2</h2>
              <p>Tinjau dan jalankan <code>20261214030000_plan_collaboration.sql</code> di Supabase untuk mengaktifkan detail rencana, kode gabung, anggota rombongan, dan checklist.</p>
            </div>
          </section>
        </div>
      </MemberShell>
    );
  }

  const [planResult, membersResult, checklistResult] = await Promise.all([
    supabase
      .from("hiking_plans")
      .select("id,title,mountain_id,route_id,created_by,start_date,end_date,status,max_members,join_code,join_code_enabled,notes")
      .eq("id", id)
      .maybeSingle(),
    supabase.rpc("list_plan_members_with_profile", { p_plan_id: id }),
    supabase
      .from("plan_checklist_items")
      .select("id,title,category,is_completed,completed_by,completed_at,created_at")
      .eq("plan_id", id)
      .order("created_at", { ascending: true }),
  ]);

  if (planResult.error) {
    return (
      <MemberShell active="rencana">
        <div className="plans-page">
          <Link className="mountain-back-link" href="/rencana">← Kembali ke daftar rencana</Link>
          <section className="plans-setup-notice" role="alert">
            <span className="plans-notice-icon" aria-hidden="true">!</span>
            <div><h2>Detail rencana belum dapat dimuat</h2><p>Periksa policy RLS pada tabel rencana.</p></div>
          </section>
        </div>
      </MemberShell>
    );
  }

  const plan = planResult.data as PlanDetailRow | null;
  if (!plan) notFound();

  const [{ data: mountain }, routeResult] = await Promise.all([
    supabase
      .from("mountains")
      .select("id,name,slug,province,regency,elevation_m")
      .eq("id", plan.mountain_id)
      .maybeSingle(),
    plan.route_id
      ? supabase.from("hiking_routes").select("id,name,basecamp_name").eq("id", plan.route_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const members = (membersResult.data ?? []) as PlanMemberProfileRow[];
  const checklist = (checklistResult.data ?? []) as ChecklistItemRow[];
  const isLeader =
    plan.created_by === userId ||
    members.some((member) => member.user_id === userId && member.role === "leader");

  const completedCount = checklist.filter((item) => item.is_completed).length;
  const progressPercent = checklist.length
    ? Math.round((completedCount / checklist.length) * 100)
    : 0;

  const groupedChecklist = new Map<string, ChecklistItemRow[]>();
  for (const item of checklist) {
    const groupKey = item.category?.trim() || "Perlengkapan Umum";
    const group = groupedChecklist.get(groupKey) ?? [];
    group.push(item);
    groupedChecklist.set(groupKey, group);
  }

  const statusMessage = query.status ? STATUS_FEEDBACK[query.status] : undefined;
  const errorMessage = query.error ? ERROR_FEEDBACK[query.error] : undefined;

  return (
    <MemberShell active="rencana">
      <div className="plans-page">
        <div>
          <Link className="mountain-back-link" href="/rencana">← Kembali ke daftar rencana</Link>
        </div>

        {statusMessage && (
          <div className="plans-feedback plans-feedback-success" role="status">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="plans-feedback plans-feedback-error" role="alert">
            {errorMessage}
          </div>
        )}

        <article className="plan-detail-hero">
          <div className="plan-card-title-row">
            <div>
              <p className="auth-eyebrow">{getPlanStatusEyebrow(plan.status)}</p>
              <h1>{plan.title}</h1>
              <p className="plan-card-location">
                {mountain ? (
                  <Link className="plan-mountain-link" href={`/gunung/${encodeURIComponent(mountain.slug)}`}>
                    {mountain.name}
                  </Link>
                ) : (
                  "Gunung"
                )}
                {mountain?.province ? ` · ${mountain.province}` : ""}
                {mountain?.elevation_m ? ` · ${mountain.elevation_m.toLocaleString("id-ID")} mdpl` : ""}
                {routeResult.data ? ` · ${routeResult.data.name}` : ""}
              </p>
            </div>
            <span className="plan-status-pill">{getPlanStatusLabel(plan.status)}</span>
          </div>

          <div className="plan-card-facts">
            <div>
              <span>Tanggal</span>
              <strong>{formatPlanDateRange(plan.start_date, plan.end_date)}</strong>
            </div>
            <div>
              <span>Anggota</span>
              <strong>{members.length} / {plan.max_members} pendaki</strong>
            </div>
            <div>
              <span>Jalur &amp; Basecamp</span>
              <strong>
                {routeResult.data
                  ? `${routeResult.data.name}${routeResult.data.basecamp_name ? ` (${routeResult.data.basecamp_name})` : ""}`
                  : "Belum dipilih"}
              </strong>
            </div>
          </div>

          <div className="plan-progress-block">
            <div className="plan-progress-header">
              <span>Progres Checklist Persiapan</span>
              <strong>{progressPercent}% ({completedCount}/{checklist.length})</strong>
            </div>
            <div className="plan-progress-track" aria-hidden="true">
              <div className="plan-progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          {plan.notes && <p className="plan-card-notes">{plan.notes}</p>}
          {plan.created_by === userId && <Link className="plans-secondary-button" href={`/rencana/${plan.id}/edit`}>Edit rencana</Link>}
        </article>

        <section className="plan-detail-grid">
          {isLeader ? (
            <section className="plan-panel" aria-labelledby="leader-controls-title">
              <p className="auth-eyebrow">Kontrol ketua rombongan</p>
              <h2 id="leader-controls-title">Pengaturan rencana &amp; kode gabung</h2>

              <form action={updatePlanStatusAction} className="plan-status-form">
                <input type="hidden" name="plan_id" value={plan.id} />
                <label className="plans-field" htmlFor="plan-status-select">
                  <span>Status rencana</span>
                  <select id="plan-status-select" name="status" defaultValue={plan.status}>
                    {(Object.keys(PLAN_STATUS_LABELS) as PlanStatus[]).map((key) => (
                      <option key={key} value={key}>{PLAN_STATUS_LABELS[key]}</option>
                    ))}
                  </select>
                </label>
                <button className="plans-secondary-button" type="submit">Simpan Status</button>
              </form>

              <div className="plan-code-box">
                <div className="plan-code-box-header">
                  <div>
                    <span>Kode rombongan</span>
                    <strong>{plan.join_code}</strong>
                  </div>
                  <span className={plan.join_code_enabled ? "plan-badge-active" : "plan-badge-muted"}>
                    {plan.join_code_enabled ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
                <p className="plan-code-hint">
                  Anggota baru hanya dapat bergabung bila status rencana <strong>Persiapan</strong>, kode berstatus <strong>Aktif</strong>, dan kuota belum penuh.
                </p>
                <div className="plan-code-actions">
                  <form action={toggleJoinCodeAction}>
                    <input type="hidden" name="plan_id" value={plan.id} />
                    <input type="hidden" name="enabled" value={plan.join_code_enabled ? "false" : "true"} />
                    <button className="plans-secondary-button" type="submit">
                      {plan.join_code_enabled ? "Nonaktifkan Kode" : "Aktifkan Kode"}
                    </button>
                  </form>
                  <form action={rotateJoinCodeAction}>
                    <input type="hidden" name="plan_id" value={plan.id} />
                    <button className="plans-secondary-button" type="submit">
                      Ganti Kode Baru
                    </button>
                  </form>
                </div>
              </div>
            </section>
          ) : (
            <section className="plan-panel" aria-labelledby="member-access-title">
              <p className="auth-eyebrow">Keanggotaan rombongan</p>
              <h2 id="member-access-title">Kamu tergabung sebagai anggota</h2>
              <p className="plan-panel-muted">
                Kamu dapat ikut melengkapi dan menandai checklist persiapan selama rencana berlangsung.
              </p>
              <form action={leavePlanAction} className="plan-leave-form">
                <input type="hidden" name="plan_id" value={plan.id} />
                <button className="plans-secondary-button plan-danger-button" type="submit">
                  Keluar dari Rencana
                </button>
              </form>
            </section>
          )}

          <section className="plan-panel" aria-labelledby="members-title">
            <div className="plan-panel-header">
              <div>
                <p className="auth-eyebrow">Peserta aktif</p>
                <h2 id="members-title">Anggota Rombongan</h2>
              </div>
              <span className="plan-status-pill">{members.length} / {plan.max_members}</span>
            </div>

            {membersResult.error ? (
              <p className="plan-panel-muted">Daftar anggota belum dapat dimuat.</p>
            ) : members.length === 0 ? (
              <p className="plan-panel-muted">Belum ada anggota aktif tercatat.</p>
            ) : (
              <ul className="plan-member-list">
                {members.map((member) => {
                  const memberName = member.display_name?.trim() || "Pendaki";
                  const isMemberLeader = member.role === "leader";
                  return (
                    <li className="plan-member-item" key={member.id}>
                      <div>
                        <strong>
                          {memberName}
                          {member.user_id === userId ? " (Kamu)" : ""}
                        </strong>
                        <span>
                          {isMemberLeader ? "Ketua Rombongan" : "Anggota"}
                          {member.username ? ` · @${member.username}` : ""}
                        </span>
                      </div>
                      <div className="plan-member-actions">
                        <span className={isMemberLeader ? "plan-badge-active" : "plan-badge-muted"}>
                          {isMemberLeader ? "Leader" : "Aktif"}
                        </span>
                        {isLeader && !isMemberLeader && (
                          <form action={removePlanMemberAction}>
                            <input type="hidden" name="plan_id" value={plan.id} />
                            <input type="hidden" name="target_user_id" value={member.user_id} />
                            <button className="plan-text-danger" type="submit">Keluarkan</button>
                          </form>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </section>

        <section className="plan-panel" id="checklist" aria-labelledby="checklist-title">
          <div className="plan-panel-header">
            <div>
              <p className="auth-eyebrow">Persiapan bersama</p>
              <h2 id="checklist-title">Checklist Persiapan</h2>
            </div>
            <span className="plan-status-pill">{completedCount} / {checklist.length} siap</span>
          </div>

          <form action={addChecklistItemAction} className="checklist-add-form">
            <input type="hidden" name="plan_id" value={plan.id} />
            <label className="sr-only" htmlFor="checklist-title-input">Nama perlengkapan atau tugas</label>
            <input
              id="checklist-title-input"
              name="title"
              type="text"
              maxLength={120}
              required
              placeholder="Tambah item (mis. Jas hujan, Tenda, SIMAKSI)"
            />
            <label className="sr-only" htmlFor="checklist-category-select">Kategori checklist</label>
            <select id="checklist-category-select" name="category" defaultValue="Perlengkapan Pribadi">
              {CHECKLIST_CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            <button className="plans-primary-button" type="submit">Tambah Item</button>
          </form>

          {checklistResult.error ? (
            <p className="plan-panel-muted">Checklist belum dapat dimuat.</p>
          ) : checklist.length === 0 ? (
            <p className="plan-panel-muted">
              Belum ada item checklist. Tambahkan perlengkapan pribadi, kelompok, atau administrasi di atas.
            </p>
          ) : (
            <div className="checklist-groups">
              {Array.from(groupedChecklist.entries()).map(([category, items]) => (
                <div className="checklist-group" key={category}>
                  <h3>{category}</h3>
                  <ul className="checklist-items">
                    {items.map((item) => (
                      <li className={item.is_completed ? "checklist-item is-done" : "checklist-item"} key={item.id}>
                        <form action={toggleChecklistItemAction} className="checklist-toggle-form">
                          <input type="hidden" name="plan_id" value={plan.id} />
                          <input type="hidden" name="item_id" value={item.id} />
                          <input type="hidden" name="next_completed" value={item.is_completed ? "false" : "true"} />
                          <button
                            className="checklist-toggle-btn"
                            type="submit"
                            aria-pressed={item.is_completed}
                            aria-label={`${item.is_completed ? "Batalkan" : "Tandai selesai"} ${item.title}`}
                          >
                            <span className="checklist-box" aria-hidden="true">
                              {item.is_completed ? "✓" : ""}
                            </span>
                            <span className="checklist-item-title">{item.title}</span>
                          </button>
                        </form>
                        <form action={deleteChecklistItemAction}>
                          <input type="hidden" name="plan_id" value={plan.id} />
                          <input type="hidden" name="item_id" value={item.id} />
                          <button
                            className="plan-text-danger"
                            type="submit"
                            aria-label={`Hapus ${item.title}`}
                          >
                            Hapus
                          </button>
                        </form>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="plans-source-note">
          <strong>Cuaca dan GPX</strong>
          <span>Prakiraan cuaca bersumber dan lampiran GPX untuk rencana ini akan dihubungkan pada tahap Cuaca dan GPX. Tidak ada data contoh yang ditampilkan.</span>
        </aside>
      </div>
    </MemberShell>
  );
}
