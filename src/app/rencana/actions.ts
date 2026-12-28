"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  datePattern,
  readFormText,
  requireSummitMember,
  uuidPattern,
} from "@/lib/plans";

export type PlanActionState = {
  error?: string;
};

type JoinPlanRpcRow = {
  plan_id: string | null;
  outcome: "joined" | "already_member" | "not_found" | "code_disabled" | "plan_closed" | "plan_full";
};

const JOIN_ERROR_MESSAGES: Record<string, string> = {
  not_found: "Kode rencana tidak ditemukan. Periksa kembali penulisan kode.",
  code_disabled: "Kode gabung sedang dinonaktifkan oleh ketua rombongan.",
  plan_closed: "Rencana ini sudah tidak terbuka untuk anggota baru.",
  plan_full: "Kapasitas anggota untuk rencana ini sudah penuh.",
};

export async function createPlanAction(formData: FormData) {
  const title = readFormText(formData, "title");
  const mountainId = readFormText(formData, "mountain_id");
  const routeId = readFormText(formData, "route_id");
  const startDate = readFormText(formData, "start_date");
  const endDate = readFormText(formData, "end_date");
  const maxMembersText = readFormText(formData, "max_members");
  const notes = readFormText(formData, "notes");
  const maxMembers = Number(maxMembersText);

  if (
    !title || title.length > 90 || !uuidPattern.test(mountainId) ||
    (routeId !== "" && !uuidPattern.test(routeId)) ||
    !datePattern.test(startDate) || !datePattern.test(endDate) || endDate < startDate ||
    !Number.isInteger(maxMembers) || maxMembers < 1 || maxMembers > 30 || notes.length > 1000
  ) {
    redirect("/rencana?status=invalid#buat-rencana");
  }

  const { supabase, userId } = await requireSummitMember();

  const { data: ready, error: readinessError } = await supabase.rpc("summit_plan_access_ready");
  if (readinessError || ready !== true) redirect("/rencana?status=failed#buat-rencana");

  const { data: mountain, error: mountainError } = await supabase
    .from("mountains")
    .select("id")
    .eq("id", mountainId)
    .eq("status", "published")
    .maybeSingle();
  if (mountainError || !mountain) redirect("/rencana?status=invalid#buat-rencana");

  if (routeId) {
    const { data: route, error: routeError } = await supabase
      .from("hiking_routes")
      .select("id")
      .eq("id", routeId)
      .eq("mountain_id", mountainId)
      .eq("status", "published")
      .maybeSingle();
    if (routeError || !route) redirect("/rencana?status=invalid#buat-rencana");
  }

  const { error } = await supabase.from("hiking_plans").insert({
    created_by: userId,
    mountain_id: mountainId,
    route_id: routeId || null,
    title,
    start_date: startDate,
    end_date: endDate,
    max_members: maxMembers,
    notes: notes || null,
  });

  if (error) redirect("/rencana?status=failed#buat-rencana");
  revalidatePath("/rencana");
  redirect("/rencana?status=created");
}

export async function joinPlanByCodeAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  const joinCode = readFormText(formData, "join_code").toUpperCase();
  if (!joinCode || joinCode.length > 24) {
    return { error: "Masukkan kode rencana yang valid." };
  }

  const { supabase } = await requireSummitMember();
  const { data, error } = await supabase.rpc("join_plan_by_code", {
    p_join_code: joinCode,
  });

  if (error) {
    const devDetail =
      process.env.NODE_ENV === "development"
        ? ` (${error.code ?? "RPC_ERROR"}: ${error.message})`
        : "";
    return {
      error: `Fitur gabung rencana belum siap atau gagal diproses. Pastikan migrasi kolaborasi sudah dijalankan.${devDetail}`,
    };
  }

  const row = (Array.isArray(data) ? data[0] : data) as JoinPlanRpcRow | undefined;
  if (!row) {
    return { error: "Tidak dapat memproses kode rencana. Coba kembali." };
  }

  if ((row.outcome === "joined" || row.outcome === "already_member") && row.plan_id) {
    revalidatePath("/rencana");
    revalidatePath(`/rencana/${row.plan_id}`);
    redirect(`/rencana/${row.plan_id}?status=${row.outcome}`);
  }

  return {
    error: JOIN_ERROR_MESSAGES[row.outcome] ?? "Tidak dapat bergabung ke rencana ini.",
  };
}
