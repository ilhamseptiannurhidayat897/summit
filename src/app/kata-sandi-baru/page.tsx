import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PasswordResetForm } from "./password-reset-form";

export default function PasswordResetPage() {
  return (
    <main className="auth-page">
      <Link className="auth-brand" href="/" aria-label="SUMMIT, kembali ke halaman awal"><span aria-hidden="true">▲</span> SUMMIT</Link>
      <Suspense fallback={<section className="auth-card"><p role="status">Memeriksa tautan…</p></section>}>
        <RecoverySession />
      </Suspense>
    </main>
  );
}

async function RecoverySession() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) {
    return (
      <section className="auth-card" aria-labelledby="expired-title">
        <p className="auth-eyebrow">Tautan pemulihan</p>
        <h1 id="expired-title">Tautan tidak aktif</h1>
        <p className="auth-intro">Tautan pemulihan tidak aktif atau sudah kedaluwarsa. Minta tautan baru untuk melanjutkan.</p>
        <Link className="auth-submit auth-submit-link" href="/masuk">Kembali ke masuk</Link>
      </section>
    );
  }

  return <PasswordResetForm />;
}
