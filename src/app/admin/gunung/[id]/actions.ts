"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  MOUNTAIN_STATUS_LIST,
  isValidOptionalHttpUrl,
  parseOptionalFloat,
  parseOptionalInt,
  slugPattern,
  type MountainStatus,
} from "@/lib/admin";
import { requireSummitAdmin } from "@/lib/admin-server";
import { readFormText, uuidPattern } from "@/lib/plans";

function revalidateCatalogPaths(mountainId: string, slug?: string) {
  revalidatePath("/admin/gunung");
  revalidatePath(`/admin/gunung/${mountainId}`);
  revalidatePath("/jelajah");
  revalidatePath("/rencana");
  revalidatePath("/anggota");
  if (slug) revalidatePath(`/gunung/${slug}`);
}

function readValidMountainId(formData: FormData): string {
  const mountainId = readFormText(formData, "mountain_id");
  if (!uuidPattern.test(mountainId)) {
    redirect("/admin/gunung");
  }
  return mountainId;
}

export async function updateMountainAction(formData: FormData) {
  const mountainId = readValidMountainId(formData);
  const name = readFormText(formData, "name");
  const slug = readFormText(formData, "slug").toLocaleLowerCase("id");
  const province = readFormText(formData, "province");
  const regency = readFormText(formData, "regency");
  const elevation = parseOptionalInt(readFormText(formData, "elevation_m"), 1, 9000);
  const latitude = parseOptionalFloat(readFormText(formData, "latitude"), -90, 90);
  const longitude = parseOptionalFloat(readFormText(formData, "longitude"), -180, 180);
  const description = readFormText(formData, "description");
  const status = readFormText(formData, "status");

  if (
    name.length < 2 || name.length > 120 ||
    !slugPattern.test(slug) || slug.length < 2 || slug.length > 80 ||
    province.length > 80 || regency.length > 80 || description.length > 3000 ||
    elevation === "invalid" || latitude === "invalid" || longitude === "invalid" ||
    !MOUNTAIN_STATUS_LIST.includes(status as MountainStatus)
  ) {
    redirect(`/admin/gunung/${mountainId}?error=mountain-invalid`);
  }

  const auth = await requireSummitAdmin();
  if (auth.roleError) redirect(`/admin/gunung/${mountainId}?error=action`);

  const { error } = await auth.supabase
    .from("mountains")
    .update({
      name,
      slug,
      province: province || null,
      regency: regency || null,
      elevation_m: elevation,
      latitude,
      longitude,
      description: description || null,
      status: status as MountainStatus,
      updated_by: auth.adminId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", mountainId);

  if (error) {
    redirect(`/admin/gunung/${mountainId}?error=${error.code === "23505" ? "slug-taken" : "action"}`);
  }

  revalidateCatalogPaths(mountainId, slug);
  redirect(`/admin/gunung/${mountainId}?status=mountain-updated`);
}

export async function deleteMountainAction(formData: FormData) {
  const mountainId = readValidMountainId(formData);
  const auth = await requireSummitAdmin();
  if (auth.roleError) redirect(`/admin/gunung/${mountainId}?error=action`);

  const { error } = await auth.supabase.from("mountains").delete().eq("id", mountainId);
  if (error) {
    redirect(`/admin/gunung/${mountainId}?error=mountain-in-use`);
  }

  revalidateCatalogPaths(mountainId);
  redirect("/admin/gunung?status=deleted");
}

export async function createRouteAction(formData: FormData) {
  const mountainId = readValidMountainId(formData);
  const name = readFormText(formData, "name");
  const basecampName = readFormText(formData, "basecamp_name");
  const basecampAddress = readFormText(formData, "basecamp_address");
  const distanceKm = parseOptionalFloat(readFormText(formData, "distance_km"), 0.1, 500);
  const durationHours = parseOptionalFloat(readFormText(formData, "estimated_duration_hours"), 0.1, 500);
  const description = readFormText(formData, "description");
  const sourceNotes = readFormText(formData, "source_notes");
  const status = readFormText(formData, "status");
  const markVerified = formData.get("mark_verified") === "on";

  if (
    name.length < 2 || name.length > 120 ||
    basecampName.length > 120 || basecampAddress.length > 300 ||
    description.length > 2000 || sourceNotes.length > 500 ||
    distanceKm === "invalid" || durationHours === "invalid" ||
    !MOUNTAIN_STATUS_LIST.includes(status as MountainStatus)
  ) {
    redirect(`/admin/gunung/${mountainId}?error=route-invalid#jalur`);
  }

  const auth = await requireSummitAdmin();
  if (auth.roleError) redirect(`/admin/gunung/${mountainId}?error=action#jalur`);

  const { error } = await auth.supabase.from("hiking_routes").insert({
    mountain_id: mountainId,
    name,
    basecamp_name: basecampName || null,
    basecamp_address: basecampAddress || null,
    distance_km: distanceKm,
    estimated_duration_hours: durationHours,
    description: description || null,
    source_notes: sourceNotes || null,
    status: status as MountainStatus,
    verified_at: markVerified ? new Date().toISOString() : null,
    created_by: auth.adminId,
    updated_by: auth.adminId,
  });

  if (error) {
    redirect(`/admin/gunung/${mountainId}?error=action#jalur`);
  }

  revalidateCatalogPaths(mountainId);
  redirect(`/admin/gunung/${mountainId}?status=route-added#jalur`);
}

export async function updateRouteAction(formData: FormData) {
  const mountainId = readValidMountainId(formData);
  const routeId = readFormText(formData, "route_id");
  const name = readFormText(formData, "name");
  const basecampName = readFormText(formData, "basecamp_name");
  const basecampAddress = readFormText(formData, "basecamp_address");
  const distanceKm = parseOptionalFloat(readFormText(formData, "distance_km"), 0.1, 500);
  const durationHours = parseOptionalFloat(readFormText(formData, "estimated_duration_hours"), 0.1, 500);
  const description = readFormText(formData, "description");
  const sourceNotes = readFormText(formData, "source_notes");
  const status = readFormText(formData, "status");
  const markVerified = formData.get("mark_verified") === "on";

  if (
    !uuidPattern.test(routeId) ||
    name.length < 2 || name.length > 120 ||
    basecampName.length > 120 || basecampAddress.length > 300 ||
    description.length > 2000 || sourceNotes.length > 500 ||
    distanceKm === "invalid" || durationHours === "invalid" ||
    !MOUNTAIN_STATUS_LIST.includes(status as MountainStatus)
  ) {
    redirect(`/admin/gunung/${mountainId}?error=route-invalid#jalur`);
  }

  const auth = await requireSummitAdmin();
  if (auth.roleError) redirect(`/admin/gunung/${mountainId}?error=action#jalur`);

  const updatePayload: Record<string, unknown> = {
    name,
    basecamp_name: basecampName || null,
    basecamp_address: basecampAddress || null,
    distance_km: distanceKm,
    estimated_duration_hours: durationHours,
    description: description || null,
    source_notes: sourceNotes || null,
    status: status as MountainStatus,
    updated_by: auth.adminId,
    updated_at: new Date().toISOString(),
  };

  if (markVerified) {
    updatePayload.verified_at = new Date().toISOString();
  }

  const { error } = await auth.supabase
    .from("hiking_routes")
    .update(updatePayload)
    .eq("id", routeId)
    .eq("mountain_id", mountainId);

  if (error) {
    redirect(`/admin/gunung/${mountainId}?error=action#jalur`);
  }

  revalidateCatalogPaths(mountainId);
  redirect(`/admin/gunung/${mountainId}?status=route-updated#jalur`);
}

export async function deleteRouteAction(formData: FormData) {
  const mountainId = readValidMountainId(formData);
  const routeId = readFormText(formData, "route_id");
  if (!uuidPattern.test(routeId)) {
    redirect(`/admin/gunung/${mountainId}?error=route-invalid#jalur`);
  }

  const auth = await requireSummitAdmin();
  if (auth.roleError) redirect(`/admin/gunung/${mountainId}?error=action#jalur`);

  const { error } = await auth.supabase
    .from("hiking_routes")
    .delete()
    .eq("id", routeId)
    .eq("mountain_id", mountainId);

  if (error) {
    redirect(`/admin/gunung/${mountainId}?error=route-in-use#jalur`);
  }

  revalidateCatalogPaths(mountainId);
  redirect(`/admin/gunung/${mountainId}?status=route-deleted#jalur`);
}

export async function createSourceAction(formData: FormData) {
  const mountainId = readValidMountainId(formData);
  const sourceName = readFormText(formData, "source_name");
  const sourceUrl = readFormText(formData, "source_url");
  const notes = readFormText(formData, "notes");

  if (
    sourceName.length < 2 || sourceName.length > 160 ||
    sourceUrl.length > 500 || !isValidOptionalHttpUrl(sourceUrl) ||
    notes.length > 1000
  ) {
    redirect(`/admin/gunung/${mountainId}?error=source-invalid#sumber`);
  }

  const auth = await requireSummitAdmin();
  if (auth.roleError) redirect(`/admin/gunung/${mountainId}?error=action#sumber`);

  const { error } = await auth.supabase.from("mountain_sources").insert({
    mountain_id: mountainId,
    source_name: sourceName,
    source_url: sourceUrl || null,
    notes: notes || null,
    verified_at: new Date().toISOString(),
    verified_by: auth.adminId,
  });

  if (error) {
    redirect(`/admin/gunung/${mountainId}?error=action#sumber`);
  }

  revalidateCatalogPaths(mountainId);
  redirect(`/admin/gunung/${mountainId}?status=source-added#sumber`);
}

export async function deleteSourceAction(formData: FormData) {
  const mountainId = readValidMountainId(formData);
  const sourceId = readFormText(formData, "source_id");
  if (!uuidPattern.test(sourceId)) {
    redirect(`/admin/gunung/${mountainId}?error=source-invalid#sumber`);
  }

  const auth = await requireSummitAdmin();
  if (auth.roleError) redirect(`/admin/gunung/${mountainId}?error=action#sumber`);

  const { error } = await auth.supabase
    .from("mountain_sources")
    .delete()
    .eq("id", sourceId)
    .eq("mountain_id", mountainId);

  if (error) {
    redirect(`/admin/gunung/${mountainId}?error=action#sumber`);
  }

  revalidateCatalogPaths(mountainId);
  redirect(`/admin/gunung/${mountainId}?status=source-deleted#sumber`);
}
