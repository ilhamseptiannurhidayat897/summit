import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MemberShell } from "@/components/member-shell";
import { PlanCreateForm } from "@/app/rencana/plan-create-form";
import { requireSummitMember, uuidPattern } from "@/lib/plans";
import { updatePlanAction } from "../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> };

export default function EditPlanPage(props: Props) {
  return <Suspense fallback={<main className="member-loading" role="status">Memuat rencana…</main>}><EditPlanContent {...props} /></Suspense>;
}

async function EditPlanContent({ params, searchParams }: Props) {
  const [{ id }, query, { supabase, userId }] = await Promise.all([params, searchParams, requireSummitMember()]);
  if (!uuidPattern.test(id)) notFound();
  const { data: plan, error } = await supabase.from("hiking_plans")
    .select("id,title,mountain_id,route_id,start_date,end_date,max_members,notes")
    .eq("id", id).eq("created_by", userId).maybeSingle();
  if (error) return <MemberShell active="rencana"><p role="alert">Rencana belum dapat dimuat.</p></MemberShell>;
  if (!plan) notFound();
  const [mountains, routes] = await Promise.all([
    supabase.from("mountains").select("id,name,province").eq("status", "published").order("name"),
    supabase.from("hiking_routes").select("id,mountain_id,name").eq("status", "published").order("name"),
  ]);
  const message = query.error === "capacity" ? "Batas anggota tidak boleh kurang dari jumlah peserta aktif."
    : query.error === "invalid" ? "Periksa isian rencana dan pilihan jalur."
    : query.error ? "Perubahan belum dapat disimpan. Data rencana tetap seperti semula." : null;
  return <MemberShell active="rencana"><div className="plans-page">
    <Link className="mountain-back-link" href="/rencana">← Kembali ke rencana</Link>
    <header className="plans-heading"><div><p className="auth-eyebrow">Persiapan perjalanan</p><h1>Edit rencana</h1><p>Perbarui informasi perjalanan rombonganmu.</p></div></header>
    {message && <p className="plans-feedback plans-feedback-error" role="alert">{message}</p>}
    {mountains.error || routes.error ? <p role="alert">Pilihan gunung dan jalur belum dapat dimuat.</p> :
      <section className="plans-create-section"><PlanCreateForm mountains={mountains.data ?? []} routes={routes.data ?? []} initial={plan} action={updatePlanAction} /></section>}
  </div></MemberShell>;
}
