"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updatePasswordAction } from "./actions";
import type { AuthFormState } from "@/app/masuk/actions";

const emptyState: AuthFormState = {};

export function PasswordResetForm() {
  const [state, action, pending] = useActionState(updatePasswordAction, emptyState);

  return (
    <section className="auth-card" aria-labelledby="new-password-title">
      <p className="auth-eyebrow">Pemulihan akun</p>
      <h1 id="new-password-title">Buat kata sandi baru</h1>
      <p className="auth-intro">Pilih kata sandi baru untuk akun SUMMIT Anda.</p>

      {state.error && <p className="form-message form-message-error" role="alert">{state.error}</p>}
      {state.success && <p className="form-message form-message-success" role="status">{state.success} <Link href="/masuk">Masuk</Link></p>}

      {!state.success && (
        <form action={action} className="auth-form">
          <label className="field-label" htmlFor="new-password">Kata sandi baru</label>
          <input className="auth-input" id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          <label className="field-label" htmlFor="password-confirmation">Ulangi kata sandi</label>
          <input className="auth-input" id="password-confirmation" name="passwordConfirmation" type="password" autoComplete="new-password" minLength={8} required />
          <button className="auth-submit" type="submit" disabled={pending}>
            {pending ? "Menyimpan…" : "Simpan kata sandi baru"}
          </button>
        </form>
      )}
    </section>
  );
}
