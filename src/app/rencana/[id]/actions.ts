"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  PLAN_STATUS_LABELS,
  datePattern,
  readFormText,
  requireSummitMember,
  uuidPattern,
  type PlanStatus,
} from "@/lib/plans";

const ALLOWED_STATUSES = new Set<string>(Object.keys(PLAN_STATUS_LABELS));

function revalidatePlanRoutes(planId: string) {
  revalidatePath("/rencana");
  revalidatePath(`/rencana/${planId}`);
  revalidatePath("/anggota");
}

function readValidPlanId(formData: FormData): string {
  const planId = readFormText(formData, "plan_id");
  if (!uuidPattern.test(planId)) {
    redirect("/rencana?status=invalid");
  }
  return planId;
}

export async function updatePlanAction(formData: FormData) {
  const planId = readValidPlanId(formData);
  const editPath = `/rencana/${planId}/edit`;
  const title = readFormText(formData, "title");
  const mountainId = readFormText(formData, "mountain_id");
  const routeId = readFormText(formData, "route_id");
  const startDate = readFormText(formData, "start_date");
  const endDate = readFormText(formData, "end_date");
  const maxMembers = Number(readFormText(formData, "max_members"));
  const notes = readFormText(formData, "notes");
  if (!title || title.length > 90 || !uuidPattern.test(mountainId) ||
      (routeId && !uuidPattern.test(routeId)) || !datePattern.test(startDate) ||
      !datePattern.test(endDate) || endDate < startDate || !Number.isInteger(maxMembers) ||
      maxMembers < 1 || maxMembers > 30 || notes.length > 1000) {
    redirect(`${editPath}?error=invalid`);
  }

  const { supabase, userId } = await requireSummitMember();
  const [{ data: mountain, error: mountainError }, { count, error: countError }] = await Promise.all([
    supabase.from("mountains").select("id").eq("id", mountainId).eq("status", "published").maybeSingle(),
    supabase.from("plan_members").select("id", { count: "exact", head: true }).eq("plan_id", planId).eq("status", "active"),
  ]);
  if (mountainError || !mountain || countError) redirect(`${editPath}?error=action`);
  if ((count ?? 0) > maxMembers) redirect(`${editPath}?error=capacity`);
  if (routeId) {
    const { data: route, error } = await supabase.from("hiking_routes").select("id")
      .eq("id", routeId).eq("mountain_id", mountainId).eq("status", "published").maybeSingle();
    if (error || !route) redirect(`${editPath}?error=invalid`);
  }
  const { data, error } = await supabase.from("hiking_plans").update({
    title, mountain_id: mountainId, route_id: routeId || null, start_date: startDate,
    end_date: endDate, max_members: maxMembers, notes: notes || null,
  }).eq("id", planId).eq("created_by", userId).select("id").maybeSingle();
  if (error || !data) redirect(`${editPath}?error=action`);
  revalidatePlanRoutes(planId);
  redirect(`/rencana/${planId}?status=updated`);
}

export async function updatePlanStatusAction(formData: FormData) {
  const planId = readValidPlanId(formData);
  const status = readFormText(formData, "status");
  if (!ALLOWED_STATUSES.has(status)) {
    redirect(`/rencana/${planId}?error=invalid`);
  }

  const { supabase } = await requireSummitMember();
  const { error } = await supabase.rpc("update_plan_status", {
    p_plan_id: planId,
    p_status: status as PlanStatus,
  });

  if (error) {
    redirect(`/rencana/${planId}?error=action`);
  }

  revalidatePlanRoutes(planId);
  redirect(`/rencana/${planId}?status=status-updated`);
}

export async function toggleJoinCodeAction(formData: FormData) {
  const planId = readValidPlanId(formData);
  const enabledText = readFormText(formData, "enabled");
  if (enabledText !== "true" && enabledText !== "false") {
    redirect(`/rencana/${planId}?error=invalid`);
  }

  const { supabase } = await requireSummitMember();
  const { error } = await supabase.rpc("set_plan_join_code_enabled", {
    p_plan_id: planId,
    p_enabled: enabledText === "true",
  });

  if (error) {
    redirect(`/rencana/${planId}?error=action`);
  }

  revalidatePlanRoutes(planId);
  redirect(`/rencana/${planId}?status=code-toggled`);
}

export async function rotateJoinCodeAction(formData: FormData) {
  const planId = readValidPlanId(formData);

  const { supabase } = await requireSummitMember();
  const { error } = await supabase.rpc("rotate_plan_join_code", {
    p_plan_id: planId,
  });

  if (error) {
    redirect(`/rencana/${planId}?error=action`);
  }

  revalidatePlanRoutes(planId);
  redirect(`/rencana/${planId}?status=code-rotated`);
}

export async function removePlanMemberAction(formData: FormData) {
  const planId = readValidPlanId(formData);
  const targetUserId = readFormText(formData, "target_user_id");
  if (!uuidPattern.test(targetUserId)) {
    redirect(`/rencana/${planId}?error=invalid`);
  }

  const { supabase } = await requireSummitMember();
  const { error } = await supabase.rpc("remove_plan_member", {
    p_plan_id: planId,
    p_target_user_id: targetUserId,
  });

  if (error) {
    redirect(`/rencana/${planId}?error=action`);
  }

  revalidatePlanRoutes(planId);
  redirect(`/rencana/${planId}?status=member-removed`);
}

export async function leavePlanAction(formData: FormData) {
  const planId = readValidPlanId(formData);

  const { supabase } = await requireSummitMember();
  const { error } = await supabase.rpc("leave_hiking_plan", {
    p_plan_id: planId,
  });

  if (error) {
    redirect(`/rencana/${planId}?error=action`);
  }

  revalidatePlanRoutes(planId);
  redirect("/rencana?status=left");
}

export async function addChecklistItemAction(formData: FormData) {
  const planId = readValidPlanId(formData);
  const title = readFormText(formData, "title");
  const category = readFormText(formData, "category");

  if (!title || title.length > 120 || category.length > 60) {
    redirect(`/rencana/${planId}?error=checklist-invalid#checklist`);
  }

  const { supabase } = await requireSummitMember();
  const { error } = await supabase.from("plan_checklist_items").insert({
    plan_id: planId,
    title,
    category: category || null,
  });

  if (error) {
    redirect(`/rencana/${planId}?error=action#checklist`);
  }

  revalidatePath(`/rencana/${planId}`);
  redirect(`/rencana/${planId}?status=checklist-added#checklist`);
}

export async function toggleChecklistItemAction(formData: FormData) {
  const planId = readValidPlanId(formData);
  const itemId = readFormText(formData, "item_id");
  const nextCompletedText = readFormText(formData, "next_completed");

  if (!uuidPattern.test(itemId) || (nextCompletedText !== "true" && nextCompletedText !== "false")) {
    redirect(`/rencana/${planId}?error=invalid#checklist`);
  }

  const nextCompleted = nextCompletedText === "true";
  const { supabase, userId } = await requireSummitMember();

  const { error } = await supabase
    .from("plan_checklist_items")
    .update({
      is_completed: nextCompleted,
      completed_by: nextCompleted ? userId : null,
      completed_at: nextCompleted ? new Date().toISOString() : null,
    })
    .eq("id", itemId)
    .eq("plan_id", planId);

  if (error) {
    redirect(`/rencana/${planId}?error=action#checklist`);
  }

  revalidatePath(`/rencana/${planId}`);
  redirect(`/rencana/${planId}#checklist`);
}

export async function deleteChecklistItemAction(formData: FormData) {
  const planId = readValidPlanId(formData);
  const itemId = readFormText(formData, "item_id");
  if (!uuidPattern.test(itemId)) {
    redirect(`/rencana/${planId}?error=invalid#checklist`);
  }

  const { supabase } = await requireSummitMember();
  const { error } = await supabase
    .from("plan_checklist_items")
    .delete()
    .eq("id", itemId)
    .eq("plan_id", planId);

  if (error) {
    redirect(`/rencana/${planId}?error=action#checklist`);
  }

  revalidatePath(`/rencana/${planId}`);
  redirect(`/rencana/${planId}#checklist`);
}
