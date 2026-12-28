import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireSummitAdmin() {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const adminId = claimsData?.claims?.sub;
  if (claimsError || typeof adminId !== "string") redirect("/masuk");

  const { data: role, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", adminId)
    .eq("role", "admin")
    .limit(1)
    .maybeSingle();

  if (roleError) {
    return { supabase, adminId, roleError: true as const };
  }

  if (role?.role !== "admin") redirect("/status-akun");

  return { supabase, adminId, roleError: false as const };
}
