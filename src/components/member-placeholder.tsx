import { Suspense } from "react";
import { redirect } from "next/navigation";
import { MemberShell, type MemberSection } from "@/components/member-shell";
import { createClient } from "@/lib/supabase/server";

export function MemberPlaceholder({
  active,
  eyebrow,
  title,
  description,
}: {
  active: MemberSection;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <Suspense fallback={<main className="member-loading" role="status">Memeriksa akses akun…</main>}>
      <PlaceholderContent active={active} eyebrow={eyebrow} title={title} description={description} />
    </Suspense>
  );
}

async function PlaceholderContent({
  active,
  eyebrow,
  title,
  description,
}: {
  active: MemberSection;
  eyebrow: string;
  title: string;
  description: string;
}) {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();
  const userId = authData?.claims?.sub;
  if (authError || typeof userId !== "string") redirect("/masuk");

  const { data: roles, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);
  if (error || !roles?.some(({ role }) => role === "admin" || role === "member")) redirect("/status-akun");

  return (
    <MemberShell active={active}>
      <section className="feature-placeholder">
        <p className="auth-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="feature-placeholder-note">Bagian ini belum tersedia di SUMMIT.</div>
      </section>
    </MemberShell>
  );
}
