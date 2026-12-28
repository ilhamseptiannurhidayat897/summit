"use server";

import { createClient } from "@/lib/supabase/server";
import type { AuthFormState } from "@/app/masuk/actions";

function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function updatePasswordAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const password = readText(formData, "password");
  const confirmation = readText(formData, "passwordConfirmation");

  if (password.length < 8) {
    return { error: "Gunakan kata sandi minimal 8 karakter." };
  }
  if (password !== confirmation) {
    return { error: "Kata sandi dan konfirmasi belum sama." };
  }

  try {
    const supabase = await createClient();
    const { data, error: claimsError } = await supabase.auth.getClaims();
    if (claimsError || !data?.claims) {
      return { error: "Sesi pemulihan tidak aktif. Minta tautan pemulihan yang baru." };
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      return { error: "Kata sandi belum dapat diperbarui. Coba lagi." };
    }

    await supabase.auth.signOut();
    return { success: "Kata sandi berhasil diperbarui. Silakan masuk kembali." };
  } catch {
    return { error: "Kata sandi belum dapat diperbarui. Coba lagi." };
  }
}
