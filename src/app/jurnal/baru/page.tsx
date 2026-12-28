import { Suspense } from "react";
import { JournalEditor } from "../journal-editor";

export default function NewJournalPage() {
  return <Suspense fallback={<main className="member-loading" role="status">Memuat formulir…</main>}><JournalEditor /></Suspense>;
}
