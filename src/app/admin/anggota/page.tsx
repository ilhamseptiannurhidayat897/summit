import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { createClient } from "@/lib/supabase/server";
import { approveMemberAction } from "./actions";

type PendingMember = {
  user_id: string;
  email: string | null;
  display_name: string | null;
  username: string | null;
  created_at: string;
};

type PageProps = {
  searchParams: Promise<{ approved?: string; error?: string }>;
};

export default function AdminMembersPage(props: PageProps) {
  return (
    <Suspense fallback={<AdminMessage title="Memuat administrasi" detail="Memeriksa sesi dan akses admin…" />}>
      <AdminMembersContent {...props} />
    </Suspense>
  );
}

async function AdminMembersContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const adminId = claimsData?.claims?.sub;

  if (claimsError || typeof adminId !== "string") redirect("/masuk");

  const { data: role, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", adminId)
    .eq("role", "admin")
    .limit(1)
    .maybeSingle();

  if (roleError) {
    return <AdminMessage title="Pemeriksaan akses belum tersedia" detail="Policy RLS untuk keanggotaan belum terpasang. Minta administrator proyek menyiapkan migrasi SUMMIT terlebih dahulu." />;
  }
  if (role?.role !== "admin") redirect("/status-akun");

  const { data, error } = await supabase.rpc("list_pending_members");
  if (error) {
    return <AdminMessage title="Daftar pemohon belum dapat dimuat" detail="Pastikan migrasi persetujuan anggota sudah diterapkan dan role admin awal sudah disiapkan." />;
  }

  const pendingMembers = (data ?? []) as PendingMember[];

  return (
    <AdminShell active="anggota">
      <section aria-labelledby="admin-title">
        <p className="auth-eyebrow">Administrasi SUMMIT</p>
        <h1 id="admin-title">Persetujuan anggota</h1>
        <p className="admin-intro">Tinjau akun yang menunggu akses. Persetujuan memberi akun peran anggota.</p>

        {params.approved && <p className="form-message form-message-success" role="status">Akses anggota berhasil disetujui.</p>}
        {params.error && <p className="form-message form-message-error" role="alert">Perubahan belum tersimpan. Muat ulang halaman dan periksa akses database.</p>}

        {pendingMembers.length === 0 ? (
          <div className="admin-empty"><span aria-hidden="true">✓</span><h2>Tidak ada permohonan tertunda</h2><p>Akun baru akan muncul di sini setelah mekanisme pendaftaran undangan disiapkan.</p></div>
        ) : (
          <ul className="member-requests">
            {pendingMembers.map((member) => (
              <li className="member-request" key={member.user_id}>
                <div className="member-request-copy">
                  <h2>{member.display_name?.trim() || "Nama belum diisi"}</h2>
                  <p>{member.email || "Email tidak tersedia"}</p>
                  {member.username && <p>@{member.username}</p>}
                  <time dateTime={member.created_at}>{new Date(member.created_at).toLocaleDateString("id-ID", { dateStyle: "long" })}</time>
                </div>
                <form action={approveMemberAction}>
                  <input type="hidden" name="user_id" value={member.user_id} />
                  <button className="admin-approve" type="submit">Setujui anggota</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminShell>
  );
}

function AdminMessage({ title, detail }: { title: string; detail: string }) {
  return (
    <main className="admin-page">
      <header className="admin-header"><Link className="auth-brand" href="/">▲ SUMMIT</Link></header>
      <section className="admin-content auth-card">
        <p className="auth-eyebrow">Administrasi SUMMIT</p>
        <h1>{title}</h1>
        <p className="auth-intro">{detail}</p>
        <a className="back-link" href="/status-akun">Kembali ke status akun</a>
      </section>
    </main>
  );
}
