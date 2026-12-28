import { Suspense } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { getMountainStatusLabel } from "@/lib/admin";
import { requireSummitAdmin } from "@/lib/admin-server";
import { MountainCreateForm } from "./mountain-create-form";

type AdminMountainRow = {
  id: string;
  name: string;
  slug: string;
  province: string | null;
  regency: string | null;
  elevation_m: number | null;
  status: string;
};

type RouteCountRow = {
  mountain_id: string;
};

export default function AdminMountainsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <Suspense fallback={<main className="admin-page"><p role="status">Memuat katalog admin…</p></main>}>
      <AdminMountainsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminMountainsContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [params, auth] = await Promise.all([searchParams, requireSummitAdmin()]);

  if (auth.roleError) {
    return (
      <AdminShell active="gunung">
        <section className="admin-empty">
          <h1>Pemeriksaan akses belum tersedia</h1>
          <p>Policy RLS keanggotaan belum terpasang di database.</p>
        </section>
      </AdminShell>
    );
  }

  const { data: ready, error: readyError } = await auth.supabase.rpc("summit_admin_mountains_ready");
  const isReady = !readyError && ready === true;

  if (!isReady) {
    return (
      <AdminShell active="gunung">
        <section aria-labelledby="admin-mountains-title">
          <p className="auth-eyebrow">Administrasi SUMMIT</p>
          <h1 id="admin-mountains-title">Gunung &amp; Jalur Resmi</h1>
          <p className="admin-intro">Kelola katalog gunung, jalur pendakian, dan sumber verifikasi.</p>
          <section className="plans-setup-notice" role="status">
            <span className="plans-notice-icon" aria-hidden="true">↻</span>
            <div>
              <h2>Migrasi admin gunung belum dijalankan</h2>
              <p>
                Jalankan isi file <code>supabase/migrations/20261214040000_admin_mountains.sql</code> di SQL Editor Supabase terlebih dahulu agar admin dapat menambah dan mengelola gunung, jalur, serta sumber informasi.
              </p>
            </div>
          </section>
        </section>
      </AdminShell>
    );
  }

  const [{ data: mountainRows, error: mountainsError }, { data: routeRows }] = await Promise.all([
    auth.supabase
      .from("mountains")
      .select("id,name,slug,province,regency,elevation_m,status")
      .order("name", { ascending: true }),
    auth.supabase.from("hiking_routes").select("mountain_id"),
  ]);

  const mountains = (mountainRows ?? []) as AdminMountainRow[];
  const routeCounts = new Map<string, number>();
  for (const route of (routeRows ?? []) as RouteCountRow[]) {
    routeCounts.set(route.mountain_id, (routeCounts.get(route.mountain_id) ?? 0) + 1);
  }

  return (
    <AdminShell active="gunung">
      <div className="admin-stack">
        <header className="plans-heading">
          <div>
            <p className="auth-eyebrow">Administrasi SUMMIT</p>
            <h1>Gunung &amp; Jalur Resmi</h1>
            <p>Hanya gunung dan jalur berstatus <strong>Terpublikasi</strong> yang tampil di Jelajah dan dapat dipilih saat membuat Rencana.</p>
          </div>
          <a className="plans-primary-button" href="#tambah-gunung">
            <span aria-hidden="true">＋</span> Tambah Gunung
          </a>
        </header>

        {params.status === "deleted" && (
          <p className="form-message form-message-success" role="status">Data gunung berhasil dihapus.</p>
        )}

        {mountainsError ? (
          <section className="plans-setup-notice" role="alert">
            <span className="plans-notice-icon" aria-hidden="true">!</span>
            <div>
              <h2>Daftar gunung belum dapat dimuat</h2>
              <p>Periksa policy admin pada tabel <code>mountains</code>.</p>
            </div>
          </section>
        ) : mountains.length === 0 ? (
          <div className="admin-empty">
            <span aria-hidden="true">▲</span>
            <h2>Belum ada data gunung</h2>
            <p>Tambahkan gunung pertama melalui formulir di bawah agar katalog dan fitur Rencana bisa digunakan.</p>
          </div>
        ) : (
          <ul className="admin-mountain-list" aria-label="Daftar gunung resmi">
            {mountains.map((mountain) => {
              const count = routeCounts.get(mountain.id) ?? 0;
              return (
                <li className="admin-mountain-row" key={mountain.id}>
                  <div className="admin-mountain-copy">
                    <div className="admin-mountain-title-line">
                      <h2>{mountain.name}</h2>
                      <span className={mountain.status === "published" ? "plan-badge-active" : "plan-badge-muted"}>
                        {getMountainStatusLabel(mountain.status)}
                      </span>
                    </div>
                    <p>
                      {[mountain.regency, mountain.province].filter(Boolean).join(", ") || "Wilayah belum dicatat"}
                      {mountain.elevation_m ? ` · ${mountain.elevation_m.toLocaleString("id-ID")} mdpl` : ""}
                      {` · ${count} jalur`}
                    </p>
                    <p className="admin-slug-text">/{mountain.slug}</p>
                  </div>
                  <div className="admin-mountain-actions">
                    {mountain.status === "published" && (
                      <Link className="plans-secondary-button" href={`/gunung/${encodeURIComponent(mountain.slug)}`}>
                        Lihat Katalog
                      </Link>
                    )}
                    <Link className="plans-primary-button" href={`/admin/gunung/${mountain.id}`}>
                      Kelola &amp; Jalur
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <section className="plans-create-section" id="tambah-gunung">
          <div className="plans-section-heading">
            <div>
              <p className="auth-eyebrow">Tambah data resmi</p>
              <h2>Tambah Gunung Baru</h2>
              <p>Isi data utama gunung. Jalur pendakian dan sumber verifikasi ditambahkan setelah gunung disimpan.</p>
            </div>
          </div>
          <MountainCreateForm />
        </section>
      </div>
    </AdminShell>
  );
}
