import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export type PlanStatus = "planning" | "ongoing" | "completed" | "cancelled";

export const PLAN_STATUS_LABELS: Record<PlanStatus, string> = {
  planning: "Persiapan",
  ongoing: "Berlangsung",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export const PLAN_STATUS_EYEBROWS: Record<PlanStatus, string> = {
  planning: "Rencana terbuka",
  ongoing: "Sedang berlangsung",
  completed: "Perjalanan selesai",
  cancelled: "Dibatalkan",
};

export function getPlanStatusLabel(status: string): string {
  return PLAN_STATUS_LABELS[status as PlanStatus] ?? status;
}

export function getPlanStatusEyebrow(status: string): string {
  return PLAN_STATUS_EYEBROWS[status as PlanStatus] ?? status;
}

export function formatPlanDateRange(start: string, end: string): string {
  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  };
  const formatter = new Intl.DateTimeFormat("id-ID", options);
  const startDate = new Date(`${start}T00:00:00Z`);
  const endDate = new Date(`${end}T00:00:00Z`);
  return start === end
    ? formatter.format(startDate)
    : `${formatter.format(startDate)} – ${formatter.format(endDate)}`;
}

export function readFormText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Verifies an active authenticated session with an approved SUMMIT role.
 */
export async function requireSummitMember() {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || typeof userId !== "string") redirect("/masuk");

  const { data: roles, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);

  if (roleError || !roles?.some(({ role }) => role === "admin" || role === "member")) {
    redirect("/status-akun");
  }

  return { supabase, userId };
}
