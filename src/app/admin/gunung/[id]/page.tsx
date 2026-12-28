import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  MOUNTAIN_STATUS_LABELS,
  MOUNTAIN_STATUS_LIST,
  getMountainStatusLabel,
  type MountainStatus,
} from "@/lib/admin";
import { requireSummitAdmin } from "@/lib/admin-server";
import { uuidPattern } from "@/lib/plans";
import {
  createRouteAction,
  createSourceAction,
  deleteMountainAction,
  deleteRouteAction,
  deleteSourceAction,
  updateMountainAction,
  updateRouteAction,
} from "./actions";

type MountainDetailRow = {
  id: string;
  name: string;
  slug: string;
  province: string | null;
  regency: string | null;
  elevation_m: number | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  status: MountainStatus;
};

type RouteRow = {
  id: string;
  name: string;
  basecamp_name: string | null;
  basecamp_address: string | null;
  distance_km: number | null;
  estimated_duration_hours: number | null;
  description: string | null;
  source_notes: string | null;
  status: MountainStatus;
  verified_at: string | null;
};

type SourceRow = {
  id: string;
  source_name: string;
  source_url: string | null;
  notes: string | null;
  verified_at: string | null;
};

const STATUS_MESSAGES: Record<string, string> = {
  created: "Gunung berhasil disimpan. Tambahkan jalur pendakian dan sumber informasinya di bawah.",
  "mountain-updated": "Informasi gunung berhasil diperbarui.",
  "route-added": "Jalur pendakian baru berhasil ditambahkan.",
  "route-updated": "Jalur pendakian berhasil diperbarui.",
  "route-deleted": "Jalur pendakian berhasil dihapus.",
  "source-added": "Sumber informasi berhasil ditambahkan.",
  "source-deleted": "Sumber informasi berhasil dihapus.",
};

const ERROR_MESSAGES: Record<string, string> = {
  "mountain-invalid": "Periksa kembali data gunung (nama, slug, ketinggian, atau koordinat).",
  "slug-taken": "Slug sudah digunakan gunung lain. Gunakan slug yang berbeda.",
  "mountain-in-use": "Gunung ini tidak dapat dihapus karena masih digunakan oleh rencana pendakian.",
  "route-invalid": "Periksa kembali isian jalur pendakian (nama, jarak km, atau estimasi durasi).",
  "route-in-use": "Jalur ini tidak dapat dihapus karena masih dipilih pada rencana pendakian.",
  "source-invalid": "Nama sumber wajib diisi dan URL sumber harus diawali http:// atau https://.",
  action: "Perubahan belum dapat disimpan. Periksa migrasi RLS dan coba kembali.",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string; error?: string }>;
};

export default function AdminMountainDetailPage(props: PageProps) {
  return (
    <Suspense fallback={<main className="admin-page"><p role="status">Memuat detail gunung…</p></main>}>
      <AdminMountainDetailContent {...props} />
    </Suspense>
  );
}

async function AdminMountainDetailContent({ params, searchParams }: PageProps) {
  const [{ id }, query, auth] = await Promise.all([params, searchParams, requireSummitAdmin()]);

  if (!uuidPattern.test(id)) notFound();

  if (auth.roleError) {
    return (
      <AdminShell active="gunung">
        <section className="admin-empty">
          <h1>Pemeriksaan akses belum tersedia</h1>
          <p>Policy RLS keanggotaan belum terpasang.</p>
        </section>
      </AdminShell>
    );
  }

  const [mountainResult, routesResult, sourcesResult] = await Promise.all([
    auth.supabase
      .from("mountains")
      .select("id,name,slug,province,regency,elevation_m,latitude,longitude,description,status")
      .eq("id", id)
      .maybeSingle(),
    auth.supabase
      .from("hiking_routes")
      .select("id,name,basecamp_name,basecamp_address,distance_km,estimated_duration_hours,description,source_notes,status,verified_at")
      .eq("mountain_id", id)
      .order("name", { ascending: true }),
    auth.supabase
      .from("mountain_sources")
      .select("id,source_name,source_url,notes,verified_at")
      .eq("mountain_id", id)
      .order("created_at", { ascending: true }),
  ]);

  if (mountainResult.error) {
    return (
      <AdminShell active="gunung">
        <Link className="mountain-back-link" href="/admin/gunung">← Kembali ke daftar gunung</Link>
        <section className="plans-setup-notice" role="alert">
          <span className="plans-notice-icon" aria-hidden="true">!</span>
          <div>
            <h2>Data gunung belum dapat diakses</h2>
            <p>Pastikan migrasi <code>20261214040000_admin_mountains.sql</code> sudah dijalankan di SQL Editor Supabase.</p>
          </div>
        </section>
      </AdminShell>
    );
  }

  const mountain = mountainResult.data as MountainDetailRow | null;
  if (!mountain) notFound();

  const routes = (routesResult.data ?? []) as RouteRow[];
  const sources = (sourcesResult.data ?? []) as SourceRow[];
  const statusMessage = query.status ? STATUS_MESSAGES[query.status] : undefined;
  const errorMessage = query.error ? ERROR_MESSAGES[query.error] : undefined;

  return (
    <AdminShell active="gunung">
      <div className="admin-stack">
        <div>
          <Link className="mountain-back-link" href="/admin/gunung">← Kembali ke daftar gunung</Link>
        </div>

        <header className="plans-heading">
          <div>
            <p className="auth-eyebrow">Kelola data resmi</p>
            <h1>{mountain.name}</h1>
            <p>
              Status saat ini: <strong>{getMountainStatusLabel(mountain.status)}</strong> · /{mountain.slug}
            </p>
          </div>
          {mountain.status === "published" && (
            <Link className="plans-secondary-button" href={`/gunung/${encodeURIComponent(mountain.slug)}`}>
              Lihat halaman member ↗
            </Link>
          )}
        </header>

        {statusMessage && <p className="form-message form-message-success" role="status">{statusMessage}</p>}
        {errorMessage && <p className="form-message form-message-error" role="alert">{errorMessage}</p>}

        <section className="plans-create-section" aria-labelledby="edit-mountain-title">
          <div className="plans-section-heading">
            <div>
              <p className="auth-eyebrow">Informasi gunung</p>
              <h2 id="edit-mountain-title">Edit Data Gunung</h2>
            </div>
          </div>

          <form action={updateMountainAction} className="plans-form">
            <input type="hidden" name="mountain_id" value={mountain.id} />

            <label className="plans-field">
              <span>Nama gunung</span>
              <input name="name" type="text" maxLength={120} required defaultValue={mountain.name} />
            </label>

            <label className="plans-field">
              <span>Slug URL</span>
              <input name="slug" type="text" maxLength={80} required defaultValue={mountain.slug} />
            </label>

            <label className="plans-field">
              <span>Provinsi <em>opsional</em></span>
              <input name="province" type="text" maxLength={80} defaultValue={mountain.province ?? ""} />
            </label>

            <label className="plans-field">
              <span>Kabupaten / Kota <em>opsional</em></span>
              <input name="regency" type="text" maxLength={80} defaultValue={mountain.regency ?? ""} />
            </label>

            <label className="plans-field">
              <span>Ketinggian (mdpl) <em>opsional</em></span>
              <input name="elevation_m" type="number" min={1} max={9000} defaultValue={mountain.elevation_m ?? ""} />
            </label>

            <label className="plans-field">
              <span>Status katalog</span>
              <select name="status" defaultValue={mountain.status}>
                {MOUNTAIN_STATUS_LIST.map((key) => (
                  <option key={key} value={key}>{MOUNTAIN_STATUS_LABELS[key]}</option>
                ))}
              </select>
            </label>

            <label className="plans-field">
              <span>Latitude <em>opsional</em></span>
              <input name="latitude" type="number" step="any" min={-90} max={90} defaultValue={mountain.latitude ?? ""} />
            </label>

            <label className="plans-field">
              <span>Longitude <em>opsional</em></span>
              <input name="longitude" type="number" step="any" min={-180} max={180} defaultValue={mountain.longitude ?? ""} />
            </label>

            <label className="plans-field plans-field-wide">
              <span>Deskripsi gunung <em>opsional</em></span>
              <textarea name="description" rows={3} maxLength={3000} defaultValue={mountain.description ?? ""} />
            </label>

            <div className="plans-form-footer">
              <p>Ubah status ke <strong>Terpublikasi</strong> agar tampil di Jelajah dan Rencana.</p>
              <button className="plans-primary-button" type="submit">Simpan Perubahan Gunung</button>
            </div>
          </form>

          <form action={deleteMountainAction} className="admin-delete-row">
            <input type="hidden" name="mountain_id" value={mountain.id} />
            <button className="plans-secondary-button plan-danger-button" type="submit">
              Hapus Gunung Ini
            </button>
          </form>
        </section>

        <section className="plans-create-section" id="jalur" aria-labelledby="routes-manage-title">
          <div className="plans-section-heading">
            <div>
              <p className="auth-eyebrow">Jalur pendakian ({routes.length})</p>
              <h2 id="routes-manage-title">Kelola Jalur Resmi</h2>
              <p>Jalur berstatus <strong>Terpublikasi</strong> dapat dipilih oleh anggota saat membuat rencana pendakian.</p>
            </div>
          </div>

          {routes.length > 0 && (
            <div className="admin-route-list">
              {routes.map((route) => (
                <article className="admin-route-card" key={route.id}>
                  <div className="admin-route-head">
                    <div>
                      <h3>{route.name}</h3>
                      {route.verified_at && (
                        <p className="verified-note">
                          Diverifikasi {new Date(route.verified_at).toLocaleDateString("id-ID", { dateStyle: "long" })}
                        </p>
                      )}
                    </div>
                    <span className={route.status === "published" ? "plan-badge-active" : "plan-badge-muted"}>
                      {getMountainStatusLabel(route.status)}
                    </span>
                  </div>

                  <form action={updateRouteAction} className="plans-form">
                    <input type="hidden" name="mountain_id" value={mountain.id} />
                    <input type="hidden" name="route_id" value={route.id} />

                    <label className="plans-field">
                      <span>Nama jalur</span>
                      <input name="name" type="text" maxLength={120} required defaultValue={route.name} />
                    </label>

                    <label className="plans-field">
                      <span>Status jalur</span>
                      <select name="status" defaultValue={route.status}>
                        {MOUNTAIN_STATUS_LIST.map((key) => (
                          <option key={key} value={key}>{MOUNTAIN_STATUS_LABELS[key]}</option>
                        ))}
                      </select>
                    </label>

                    <label className="plans-field">
                      <span>Nama basecamp <em>opsional</em></span>
                      <input name="basecamp_name" type="text" maxLength={120} defaultValue={route.basecamp_name ?? ""} />
                    </label>

                    <label className="plans-field">
                      <span>Jarak (km) <em>opsional</em></span>
                      <input name="distance_km" type="number" step="0.01" min="0.1" max="500" defaultValue={route.distance_km ?? ""} />
                    </label>

                    <label className="plans-field">
                      <span>Estimasi durasi (jam) <em>opsional</em></span>
                      <input name="estimated_duration_hours" type="number" step="0.1" min="0.1" max="500" defaultValue={route.estimated_duration_hours ?? ""} />
                    </label>

                    <label className="plans-field">
                      <span>Alamat basecamp <em>opsional</em></span>
                      <input name="basecamp_address" type="text" maxLength={300} defaultValue={route.basecamp_address ?? ""} />
                    </label>

                    <label className="plans-field plans-field-wide">
                      <span>Deskripsi jalur <em>opsional</em></span>
                      <textarea name="description" rows={2} maxLength={2000} defaultValue={route.description ?? ""} />
                    </label>

                    <label className="plans-field plans-field-wide">
                      <span>Catatan sumber jalur <em>opsional</em></span>
                      <input name="source_notes" type="text" maxLength={500} defaultValue={route.source_notes ?? ""} />
                    </label>

                    <label className="admin-checkbox plans-field-wide">
                      <input name="mark_verified" type="checkbox" />
                      <span>Perbarui tanggal verifikasi jalur ke hari ini</span>
                    </label>

                    <div className="plans-form-footer">
                      <p>Perubahan langsung berlaku untuk halaman detail gunung.</p>
                      <button className="plans-secondary-button" type="submit">Simpan Jalur</button>
                    </div>
                  </form>

                  <form action={deleteRouteAction} className="admin-delete-row">
                    <input type="hidden" name="mountain_id" value={mountain.id} />
                    <input type="hidden" name="route_id" value={route.id} />
                    <button className="plan-text-danger" type="submit">Hapus jalur ini</button>
                  </form>
                </article>
              ))}
            </div>
          )}

          <div className="admin-subform">
            <h3>Tambah Jalur Baru</h3>
            <form action={createRouteAction} className="plans-form">
              <input type="hidden" name="mountain_id" value={mountain.id} />

              <label className="plans-field">
                <span>Nama jalur</span>
                <input name="name" type="text" maxLength={120} required placeholder="Contoh: Jalur Palutungan" />
              </label>

              <label className="plans-field">
                <span>Status jalur</span>
                <select name="status" defaultValue="published">
                  <option value="published">Terpublikasi</option>
                  <option value="draft">Draf</option>
                  <option value="archived">Diarsipkan</option>
                </select>
              </label>

              <label className="plans-field">
                <span>Nama basecamp <em>opsional</em></span>
                <input name="basecamp_name" type="text" maxLength={120} placeholder="Basecamp Palutungan" />
              </label>

              <label className="plans-field">
                <span>Jarak (km) <em>opsional</em></span>
                <input name="distance_km" type="number" step="0.01" min="0.1" max="500" placeholder="9.8" />
              </label>

              <label className="plans-field">
                <span>Estimasi durasi (jam) <em>opsional</em></span>
                <input name="estimated_duration_hours" type="number" step="0.1" min="0.1" max="500" placeholder="7.5" />
              </label>

              <label className="plans-field">
                <span>Alamat basecamp <em>opsional</em></span>
                <input name="basecamp_address" type="text" maxLength={300} placeholder="Desa Cisantana, Cigugur, Kuningan" />
              </label>

              <label className="plans-field plans-field-wide">
                <span>Deskripsi jalur <em>opsional</em></span>
                <textarea name="description" rows={2} maxLength={2000} placeholder="Karakter jalur, pos perhentian, dan ketersediaan sumber air." />
              </label>

              <label className="plans-field plans-field-wide">
                <span>Catatan sumber jalur <em>opsional</em></span>
                <input name="source_notes" type="text" maxLength={500} placeholder="Contoh: Balai Taman Nasional Gunung Ciremai" />
              </label>

              <label className="admin-checkbox plans-field-wide">
                <input name="mark_verified" type="checkbox" defaultChecked />
                <span>Tandai jalur sudah diverifikasi hari ini</span>
              </label>

              <div className="plans-form-footer">
                <p>Jalur baru bisa dilengkapi file GPX resmi pada tahap Peta &amp; GPX.</p>
                <button className="plans-primary-button" type="submit">Tambah Jalur</button>
              </div>
            </form>
          </div>
        </section>

        <section className="plans-create-section" id="sumber" aria-labelledby="sources-manage-title">
          <div className="plans-section-heading">
            <div>
              <p className="auth-eyebrow">Transparansi informasi ({sources.length})</p>
              <h2 id="sources-manage-title">Sumber Informasi Gunung</h2>
              <p>Tampil di bagian bawah halaman detail gunung sebagai rujukan resmi.</p>
            </div>
          </div>

          {sources.length > 0 && (
            <ul className="source-list">
              {sources.map((source) => (
                <li key={source.id}>
                  <div>
                    <h3>{source.source_name}</h3>
                    {source.notes && <p>{source.notes}</p>}
                    {source.source_url && <p>{source.source_url}</p>}
                    {source.verified_at && (
                      <p className="verified-note">
                        Diverifikasi {new Date(source.verified_at).toLocaleDateString("id-ID", { dateStyle: "long" })}
                      </p>
                    )}
                  </div>
                  <form action={deleteSourceAction}>
                    <input type="hidden" name="mountain_id" value={mountain.id} />
                    <input type="hidden" name="source_id" value={source.id} />
                    <button className="plan-text-danger" type="submit">Hapus</button>
                  </form>
                </li>
              ))}
            </ul>
          )}

          <form action={createSourceAction} className="plans-form">
            <input type="hidden" name="mountain_id" value={mountain.id} />

            <label className="plans-field">
              <span>Nama sumber</span>
              <input name="source_name" type="text" maxLength={160} required placeholder="Contoh: Balai Taman Nasional" />
            </label>

            <label className="plans-field">
              <span>URL sumber <em>opsional</em></span>
              <input name="source_url" type="url" maxLength={500} placeholder="https://..." />
            </label>

            <label className="plans-field plans-field-wide">
              <span>Catatan verifikasi <em>opsional</em></span>
              <textarea name="notes" rows={2} maxLength={1000} placeholder="Ringkasan informasi yang diverifikasi dari sumber ini." />
            </label>

            <div className="plans-form-footer">
              <p>Tanggal verifikasi dicatat otomatis saat sumber ditambahkan.</p>
              <button className="plans-primary-button" type="submit">Tambah Sumber</button>
            </div>
          </form>
        </section>
      </div>
    </AdminShell>
  );
}
