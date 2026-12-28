import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MemberShell } from "@/components/member-shell";
import { JOURNAL_FIELDS, formatJournalDate, type JournalEntry } from "@/lib/journals";
import { requireSummitMember, uuidPattern } from "@/lib/plans";

export default function JournalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main className="member-loading" role="status">Memuat jurnal…</main>}><JournalDetail params={params} /></Suspense>;
}

async function JournalDetail({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, { supabase, userId }] = await Promise.all([params, requireSummitMember()]);
  if (!uuidPattern.test(id)) notFound();
  const { data, error } = await supabase.from("hiking_journals").select(JOURNAL_FIELDS).eq("id", id).eq("user_id", userId).maybeSingle();
  if (error) return <MemberShell active="jurnal"><p role="alert">Jurnal belum dapat dimuat.</p></MemberShell>;
  if (!data) notFound();
  const entry = data as JournalEntry;
  return <MemberShell active="jurnal"><article className="mountain-detail journal-detail">
    <Link className="mountain-back-link" href="/jurnal">← Kembali ke jurnal</Link>
    <header className="plans-heading"><div><p className="auth-eyebrow">{formatJournalDate(entry.entry_date)}</p><h1>{entry.title}</h1></div><Link className="plans-secondary-button" href={`/jurnal/${id}/edit`}>Edit jurnal</Link></header>
    {entry.photo_url && /^https:\/\//i.test(entry.photo_url) && <div className="journal-detail-photo">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={entry.photo_url} alt="Foto jurnal" /></div>}
    <p className="journal-body">{entry.body}</p>
  </article></MemberShell>;
}
