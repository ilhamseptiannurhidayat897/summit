"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { JournalEntry } from "@/lib/journals";
import { saveJournalAction } from "./actions";

export function JournalForm({ entry, mountains, plans, today }: {
  entry?: JournalEntry;
  mountains: Array<{ id: string; name: string }>;
  plans: Array<{ id: string; title: string }>;
  today: string;
}) {
  const [state, action, pending] = useActionState(saveJournalAction, {});
  return <form action={action} className="plans-form journal-form">
    {entry && <input type="hidden" name="id" value={entry.id} />}
    {state.error && <p className="plans-feedback plans-feedback-error plans-field-wide" role="alert">{state.error}</p>}
    <label className="plans-field plans-field-wide"><span>Judul jurnal</span><input name="title" maxLength={90} required defaultValue={entry?.title} placeholder="Cerita pendakianmu" /></label>
    <label className="plans-field"><span>Tanggal pendakian</span><input name="entry_date" type="date" required defaultValue={entry?.entry_date ?? today} /></label>
    <label className="plans-field"><span>Gunung <em>opsional</em></span><select name="mountain_id" defaultValue={entry?.mountain_id ?? ""}><option value="">Pilih gunung</option>{mountains.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
    <label className="plans-field plans-field-wide"><span>Rencana terkait <em>opsional</em></span><select name="plan_id" defaultValue={entry?.plan_id ?? ""}><option value="">Tanpa rencana</option>{plans.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
    <label className="plans-field plans-field-wide"><span>Cerita pendakian</span><textarea name="body" rows={8} maxLength={10000} required defaultValue={entry?.body} placeholder="Tuliskan pengalaman, hal yang dipelajari, dan momen yang ingin diingat…" /></label>
    <label className="plans-field plans-field-wide"><span>Tautan foto <em>opsional</em></span><input name="photo_url" type="url" maxLength={2048} defaultValue={entry?.photo_url ?? ""} placeholder="https://…" /></label>
    <div className="plans-form-footer"><Link className="plans-secondary-button" href={entry ? `/jurnal/${entry.id}` : "/jurnal"}>Batal</Link><button className="plans-primary-button" disabled={pending}>{pending ? "Menyimpan…" : "Simpan jurnal"}</button></div>
  </form>;
}
