import Link from "next/link";
import { MemberShell } from "@/components/member-shell";
import { requireSummitMember } from "@/lib/plans";
import type { JournalEntry } from "@/lib/journals";
import { JournalForm } from "./journal-form";

export async function JournalEditor({ entry }: { entry?: JournalEntry }) {
  const { supabase } = await requireSummitMember();
  const [mountains, plans] = await Promise.all([
    supabase.from("mountains").select("id,name").eq("status", "published").order("name"),
    supabase.from("hiking_plans").select("id,title").order("start_date", { ascending: false }),
  ]);
  return <MemberShell active="jurnal"><div className="plans-page">
    <Link className="mountain-back-link" href="/jurnal">← Kembali ke jurnal</Link>
    <header className="plans-heading"><div><p className="auth-eyebrow">Catatan perjalanan</p><h1>{entry ? "Edit jurnal" : "Tulis jurnal"}</h1><p>Catat pengalaman pendakianmu.</p></div></header>
    <section className="plans-create-section"><JournalForm entry={entry} mountains={mountains.data ?? []} plans={plans.data ?? []} today={new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })} /></section>
  </div></MemberShell>;
}
