import { Suspense } from "react";
import { redirect } from "next/navigation";
import { MemberShell } from "@/components/member-shell";
import { createClient } from "@/lib/supabase/server";
import { MountainCatalog, type Mountain } from "./mountain-catalog";

export default function ExplorePage() {
  return (
    <Suspense fallback={<main className="catalog-page"><p role="status">Memuat katalog gunung…</p></main>}>
      <ExploreContent />
    </Suspense>
  );
}

async function ExploreContent() {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || typeof userId !== "string") redirect("/masuk");

  const { data: roles, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);

  if (roleError || !roles?.some(({ role }) => role === "admin" || role === "member")) {
    redirect("/status-akun");
  }

  const { data, error } = await supabase
    .from("mountains")
    .select("id,name,slug,province,regency,elevation_m,description,cover_image_path,mountain_sources(source_name,source_url,notes)")
    .order("name", { ascending: true });

  return (
    <MemberShell active="jelajah">
      {error
        ? <CatalogNotice title="Katalog belum tersedia" detail="Data gunung belum dapat dimuat saat ini. Silakan coba kembali nanti." />
        : <MountainCatalog mountains={(data ?? []) as Mountain[]} />}
    </MemberShell>
  );
}

function CatalogNotice({ title, detail }: { title: string; detail: string }) {
  return (
    <section className="catalog-empty">
        <p className="auth-eyebrow">Jelajah</p>
        <h1>{title}</h1>
        <p>{detail}</p>
    </section>
  );
}
