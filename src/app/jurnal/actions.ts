"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { datePattern, readFormText, requireSummitMember, uuidPattern } from "@/lib/plans";

export type JournalFormState = { error?: string };

export async function saveJournalAction(_state: JournalFormState, formData: FormData): Promise<JournalFormState> {
  const id = readFormText(formData, "id");
  const title = readFormText(formData, "title");
  const body = readFormText(formData, "body");
  const date = readFormText(formData, "entry_date");
  const mountainId = readFormText(formData, "mountain_id");
  const planId = readFormText(formData, "plan_id");
  const photoUrl = readFormText(formData, "photo_url");
  if ((id && !uuidPattern.test(id)) || !title || title.length > 90 || !body || body.length > 10000 ||
      !datePattern.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`)) ||
      (mountainId && !uuidPattern.test(mountainId)) || (planId && !uuidPattern.test(planId))) {
    return { error: "Periksa judul, tanggal, dan isi jurnal." };
  }
  if (photoUrl) {
    try {
      const url = new URL(photoUrl);
      if (url.protocol !== "https:" || photoUrl.length > 2048) return { error: "Gunakan tautan foto HTTPS yang valid." };
    } catch { return { error: "Gunakan tautan foto HTTPS yang valid." }; }
  }

  const { supabase, userId } = await requireSummitMember();
  if (mountainId) {
    const { data } = await supabase.from("mountains").select("id").eq("id", mountainId).eq("status", "published").maybeSingle();
    if (!data) return { error: "Gunung yang dipilih belum tersedia." };
  }
  if (planId) {
    const { data } = await supabase.from("hiking_plans").select("id").eq("id", planId).maybeSingle();
    if (!data) return { error: "Rencana yang dipilih belum tersedia." };
  }
  const values = { title, body, entry_date: date, mountain_id: mountainId || null, plan_id: planId || null, photo_url: photoUrl || null, updated_at: new Date().toISOString() };
  const result = id
    ? await supabase.from("hiking_journals").update(values).eq("id", id).eq("user_id", userId).select("id").maybeSingle()
    : await supabase.from("hiking_journals").insert({ ...values, user_id: userId }).select("id").maybeSingle();
  if (result.error) {
    const code = result.error.code;
    if (code === "PGRST205" || code === "42P01") return { error: "Tabel hiking_journals belum ditemukan oleh aplikasi. Cocokkan nama tabel dengan SQL yang sudah dijalankan." };
    if (code === "PGRST204" || code === "42703") return { error: "Ada kolom jurnal yang belum ditemukan. Cocokkan struktur tabel dengan kolom jurnal aplikasi." };
    if (code === "23503") return { error: "Ada data terkait yang belum ditemukan (kode 23503). Periksa pilihan gunung dan rencana." };
    const reference = /^[A-Z0-9]{5,12}$/.test(code ?? "") ? ` (kode ${code})` : "";
    return { error: `Jurnal belum dapat disimpan${reference}. Catat kode ini untuk pemeriksaan lebih lanjut.` };
  }
  if (!result.data) return { error: "Jurnal belum dapat disimpan. Muat ulang halaman lalu coba lagi." };
  revalidatePath("/jurnal");
  revalidatePath("/anggota");
  redirect(`/jurnal/${result.data.id}?status=saved`);
}
