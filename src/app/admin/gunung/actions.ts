"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  MOUNTAIN_STATUS_LIST,
  parseOptionalFloat,
  parseOptionalInt,
  slugPattern,
  slugifyMountainName,
  type MountainStatus,
} from "@/lib/admin";
import { requireSummitAdmin } from "@/lib/admin-server";
import { readFormText } from "@/lib/plans";

export type AdminFormState = {
  error?: string;
};

export async function createMountainAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const name = readFormText(formData, "name");
  const rawSlug = readFormText(formData, "slug");
  const province = readFormText(formData, "province");
  const regency = readFormText(formData, "regency");
  const elevationRaw = readFormText(formData, "elevation_m");
  const latitudeRaw = readFormText(formData, "latitude");
  const longitudeRaw = readFormText(formData, "longitude");
  const description = readFormText(formData, "description");
  const status = readFormText(formData, "status");

  if (name.length < 2 || name.length > 120) {
    return { error: "Nama gunung wajib diisi (2–120 karakter)." };
  }

  const slug = rawSlug ? rawSlug.toLocaleLowerCase("id") : slugifyMountainName(name);
  if (!slugPattern.test(slug) || slug.length < 2 || slug.length > 80) {
    return { error: "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (-)." };
  }

  if (province.length > 80 || regency.length > 80 || description.length > 3000) {
    return { error: "Provinsi, kabupaten, atau deskripsi melebihi batas karakter." };
  }

  const elevation = parseOptionalInt(elevationRaw, 1, 9000);
  if (elevation === "invalid") {
    return { error: "Ketinggian harus berupa bilangan bulat antara 1 hingga 9.000 mdpl." };
  }

  const latitude = parseOptionalFloat(latitudeRaw, -90, 90);
  const longitude = parseOptionalFloat(longitudeRaw, -180, 180);
  if (latitude === "invalid" || longitude === "invalid") {
    return { error: "Koordinat lintang (-90..90) atau bujur (-180..180) tidak valid." };
  }

  if (!MOUNTAIN_STATUS_LIST.includes(status as MountainStatus)) {
    return { error: "Status publikasi tidak valid." };
  }

  const auth = await requireSummitAdmin();
  if (auth.roleError) {
    return { error: "Akses admin database belum siap." };
  }

  const { data: inserted, error } = await auth.supabase
    .from("mountains")
    .insert({
      name,
      slug,
      province: province || null,
      regency: regency || null,
      elevation_m: elevation,
      latitude,
      longitude,
      description: description || null,
      status: status as MountainStatus,
      created_by: auth.adminId,
      updated_by: auth.adminId,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { error: `Slug "${slug}" sudah dipakai gunung lain. Gunakan slug yang berbeda.` };
    }
    return { error: "Gagal menyimpan gunung. Pastikan migrasi admin gunung sudah dijalankan di Supabase." };
  }

  revalidatePath("/admin/gunung");
  revalidatePath("/jelajah");
  revalidatePath("/rencana");
  revalidatePath("/anggota");
  redirect(`/admin/gunung/${inserted.id}?status=created`);
}
