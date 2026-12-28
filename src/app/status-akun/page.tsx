import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOutAction } from "./actions";

export default function AccountStatusPage() {
  return (
    <main className="auth-page">
      <Link className="auth-brand" href="/" aria-label="SUMMIT, kembali ke halaman awal"><span aria-hidden="true">▲</span> SUMMIT</Link>
      <Suspense fallback={<section className="auth-card"><p role="status">Memeriksa sesi akun…</p></section>}>
        <AccountStatus />
      </Suspense>
    </main>
  );
}

async function AccountStatus() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/masuk");
  const email = typeof data.claims.email === "string" ? data.claims.email : "akun anggota";
  const userId = typeof data.claims.sub === "string" ? data.claims.sub : null;

  if (!userId) redirect("/masuk");

  const { data: memberships, error: membershipError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);

  if (!membershipError && memberships?.some((membership) => membership.role === "admin")) redirect("/admin/anggota");
  if (!membershipError && memberships?.some((membership) => membership.role === "member")) redirect("/anggota");

  return (
    <section className="auth-card" aria-labelledby="account-status-title">
      <p className="auth-eyebrow">Sesi akun aktif</p>
      <h1 id="account-status-title">{membershipError ? "Status anggota belum dapat diperiksa" : "Akses anggota menunggu verifikasi"}</h1>
      <p className="auth-intro">Sesi untuk <strong>{email}</strong> berhasil dibuat. {membershipError ? "Pemeriksaan role belum tersedia karena policy RLS belum dikonfigurasi." : "Akun belum memiliki role anggota yang disetujui admin."}</p>
      <p className="form-message form-message-info">Area anggota dan data privat tetap terkunci sampai akses akun dapat diverifikasi.</p>
      <form action={signOutAction}>
        <button className="auth-submit auth-submit-secondary" type="submit">Keluar dari akun</button>
      </form>
    </section>
  );
}


