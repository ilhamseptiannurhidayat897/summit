import Link from "next/link";
import type { ReactNode } from "react";
import { signOutAction } from "@/app/status-akun/actions";

export type AdminSection = "anggota" | "gunung";

export function AdminShell({
  active,
  children,
}: {
  active: AdminSection;
  children: ReactNode;
}) {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/admin/anggota" aria-label="SUMMIT Admin, kembali ke administrasi anggota">
          <span className="member-brand-mark" aria-hidden="true">▲</span>
          <span>SUMMIT</span>
        </Link>
        <p className="admin-sidebar-label">Workspace</p>
        <nav className="admin-nav" aria-label="Navigasi administrasi">
            <Link
              href="/admin/anggota"
              aria-current={active === "anggota" ? "page" : undefined}
              className={active === "anggota" ? "admin-nav-link is-active" : "admin-nav-link"}
            >
              Anggota
            </Link>
            <Link
              href="/admin/gunung"
              aria-current={active === "gunung" ? "page" : undefined}
              className={active === "gunung" ? "admin-nav-link is-active" : "admin-nav-link"}
            >
              Gunung &amp; Jalur
            </Link>
            <Link href="/jelajah" className="admin-nav-link">
              Katalog
            </Link>
            <Link href="/rencana" className="admin-nav-link">
              Rencana
            </Link>
        </nav>
        <div className="admin-sidebar-foot"><span className="admin-role-pill">Admin</span><span>Kontrol akses SUMMIT</span></div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-header">
          <div className="admin-header-context"><span className="admin-header-kicker">Administrasi</span><strong>{active === "anggota" ? "Anggota" : "Gunung & Jalur"}</strong></div>
          <form action={signOutAction}><button className="admin-signout" type="submit">Keluar dari akun</button></form>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
