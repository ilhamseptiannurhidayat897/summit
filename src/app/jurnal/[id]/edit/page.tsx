import { Suspense } from "react";
import { notFound } from "next/navigation";
import { JOURNAL_FIELDS, type JournalEntry } from "@/lib/journals";
import { requireSummitMember, uuidPattern } from "@/lib/plans";
import { JournalEditor } from "../../journal-editor";

export default function EditJournalPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main className="member-loading" role="status">Memuat jurnal…</main>}><EditJournal params={params} /></Suspense>;
}

async function EditJournal({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, { supabase, userId }] = await Promise.all([params, requireSummitMember()]);
  if (!uuidPattern.test(id)) notFound();
  const { data } = await supabase.from("hiking_journals").select(JOURNAL_FIELDS).eq("id", id).eq("user_id", userId).maybeSingle();
  if (!data) notFound();
  return <JournalEditor entry={data as JournalEntry} />;
}
