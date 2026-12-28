"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function approveMemberAction(formData: FormData) {
  const userId = formData.get("user_id");
  if (typeof userId !== "string" || !uuidPattern.test(userId)) {
    redirect("/admin/anggota?error=invalid");
  }

  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const adminId = claimsData?.claims?.sub;
  if (claimsError || typeof adminId !== "string") redirect("/masuk");

  const { data: adminRole, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", adminId)
    .eq("role", "admin")
    .limit(1)
    .maybeSingle();

  if (roleError || adminRole?.role !== "admin") redirect("/status-akun?error=akses");

  const { data: currentRole, error: currentRoleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();

  if (currentRoleError) redirect("/admin/anggota?error=database");
  if (currentRole) redirect("/admin/anggota?error=already-reviewed");

  const { error: insertError } = await supabase
    .from("user_roles")
    .insert({ user_id: userId, role: "member" });

  if (insertError) redirect("/admin/anggota?error=database");

  revalidatePath("/admin/anggota");
  redirect("/admin/anggota?approved=1");
}
