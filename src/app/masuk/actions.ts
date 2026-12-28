"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthFormState = {
  error?: string;
  success?: string;
};

function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function loginAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = readText(formData, "email").trim().toLowerCase();
  const password = readText(formData, "password");

  if (!isValidEmail(email) || password.length === 0) {
    return { error: "Masukkan email dan kata sandi yang valid." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      return { error: "Email atau kata sandi tidak sesuai." };
    }
  } catch {
    return { error: "Layanan masuk belum tersedia. Coba lagi beberapa saat." };
  }

  redirect("/anggota");
}

export async function requestPasswordResetAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = readText(formData, "email").trim().toLowerCase();

  if (!isValidEmail(email)) {
    return { error: "Masukkan alamat email yang valid." };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) {
    return { error: "Konfigurasi alamat aplikasi belum tersedia." };
  }

  try {
    const redirectTo = new URL("/auth/callback", siteUrl).toString();
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });

    if (error) {
      return { error: "Tautan belum dapat dikirim. Coba lagi atau hubungi admin." };
    }
  } catch {
    return { error: "Tautan belum dapat dikirim. Coba lagi atau hubungi admin." };
  }

  return {
    success: "Jika email itu terdaftar, tautan pemulihan akan dikirim. Periksa kotak masuk Anda.",
  };
}
