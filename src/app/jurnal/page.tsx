import { Suspense } from "react";
import Link from "next/link";
import { MemberShell } from "@/components/member-shell";
import { JOURNAL_FIELDS, formatJournalDate, type JournalEntry } from "@/lib/journals";
import { requireSummitMember } from "@/lib/plans";

export default function JournalPage() {
  return <Suspense fallback={<main className="member-loading" role="status">Memuat jurnal…</main>}><JournalList /></Suspense>;
}

async function JournalList() {
  const { supabase, userId } = await requireSummitMember();
  const { data, error } = await supabase.from("hiking_journals").select(JOURNAL_FIELDS)
    .eq("user_id", userId).order("entry_date", { ascending: false });
  const entries = (data ?? []) as JournalEntry[];
  return <MemberShell active="jurnal"><div className="plans-page">
    <header className="plans-heading"><div><p className="auth-eyebrow">Catatan perjalanan</p><h1>Jurnal pendakian</h1><p>Simpan cerita dan momen dari setiap perjalananmu.</p></div>
      {!error && <Link className="plans-primary-button" href="/jurnal/baru">＋ Tulis jurnal</Link>}
    </header>
    {error ? <section className="plans-setup-notice" role="status"><div><h2>Penyimpanan jurnal belum tersedia</h2><p>Jurnal akan dapat digunakan setelah struktur data jurnal disiapkan di Supabase.</p></div></section>
      : entries.length === 0 ? <section className="plans-empty-state"><span className="plans-empty-mark" aria-hidden="true">▤</span><h2>Belum ada jurnal</h2><p>Mulai catat pengalaman pendakian pertamamu.</p><Link className="plans-primary-button" href="/jurnal/baru">Tulis jurnal</Link></section>
      : <><p className="plan-panel-muted">{entries.length} catatan tersimpan</p><div className="journal-grid">{entries.map(entry => <article className="journal-card" key={entry.id}>
        <Link href={`/jurnal/${entry.id}`}>
          {entry.photo_url && /^https:\/\//i.test(entry.photo_url) ? <div className="journal-card-photo">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={entry.photo_url} alt="" /></div> : <div className="journal-card-art" aria-hidden="true">▤</div>}
          <div className="journal-card-copy"><p className="auth-eyebrow">{formatJournalDate(entry.entry_date)}</p><h2>{entry.title}</h2><p>{entry.body.length > 150 ? `${entry.body.slice(0, 150)}…` : entry.body}</p><span>Baca jurnal ↗</span></div>
        </Link>
      </article>)}</div></>}
  </div></MemberShell>;
}

