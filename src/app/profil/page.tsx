import { Suspense } from "react";
import { redirect } from "next/navigation";
import { MemberShell } from "@/components/member-shell";
import { createClient } from "@/lib/supabase/server";
import { signOutAction } from "@/app/status-akun/actions";

export default function ProfilePage() {
  return <Suspense fallback={<main className="member-loading" role="status">Memuat profil…</main>}><ProfileContent /></Suspense>;
}

async function ProfileContent() {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const userId = authData?.claims?.sub;
  if (authError || typeof userId !== "string") redirect("/masuk");

  const { data: roles, error: roleError } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (roleError || !roles?.some(({ role }) => role === "admin" || role === "member")) redirect("/status-akun");
  if (roles.some(({ role }) => role === "admin")) redirect("/admin/anggota");

  const { data: profile } = await supabase.from("profiles").select("display_name,username,phone,location,bio").eq("id", userId).maybeSingle();
  const email = typeof authData?.claims?.email === "string" ? authData.claims.email : "";

  return (
    <MemberShell active="profil">
      <section className="profile-content">
        <p className="auth-eyebrow">Akun pendaki</p>
        <h1>Profil</h1>
        <div className="profile-card">
          <div className="profile-avatar" aria-hidden="true">{(profile?.display_name?.trim()[0] || email[0] || "S").toUpperCase()}</div>
          <div><h2>{profile?.display_name?.trim() || "Nama belum diisi"}</h2><p>{email}</p></div>
        </div>
        <dl className="profile-details">
          <div><dt>Username</dt><dd>{profile?.username || "Belum diatur"}</dd></div>
          <div><dt>Nomor telepon</dt><dd>{profile?.phone || "Belum diisi"}</dd></div>
          <div><dt>Lokasi</dt><dd>{profile?.location || "Belum diisi"}</dd></div>
          <div><dt>Tentang</dt><dd>{profile?.bio || "Belum ada deskripsi"}</dd></div>
        </dl>
        <form action={signOutAction}><button className="auth-submit auth-submit-secondary" type="submit">Keluar dari akun</button></form>
      </section>
    </MemberShell>
  );
}
