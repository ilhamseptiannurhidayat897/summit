"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction, requestPasswordResetAction, type AuthFormState } from "./actions";

const emptyState: AuthFormState = {};

export function LoginExperience() {
  const [view, setView] = useState<"login" | "recovery">("login");

  if (view === "recovery") {
    return <PasswordRecoveryCard onBack={() => setView("login")} />;
  }

  return <LoginCard onForgotPassword={() => setView("recovery")} />;
}

function LoginCard({ onForgotPassword }: { onForgotPassword: () => void }) {
  const [state, action, pending] = useActionState(loginAction, emptyState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <section className="auth-card" aria-labelledby="login-title">
      <div className="auth-badge"><span aria-hidden="true">●</span> Akses anggota</div>
      <h1 id="login-title">Masuk ke SUMMIT</h1>
      <p className="auth-intro">Gunakan akun anggota terdaftar untuk mengakses rencana, peta GPX, dan jurnal pendakianmu.</p>

      {state.error && <p className="form-message form-message-error" role="alert">{state.error}</p>}

      <form action={action} className="auth-form">
        <label className="field-label" htmlFor="login-email">Email</label>
        <input
          className="auth-input"
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          required
        />

        <div className="field-row">
          <label className="field-label" htmlFor="login-password">Kata sandi</label>
          <button className="text-button" type="button" onClick={onForgotPassword}>Lupa kata sandi?</button>
        </div>
        <div className="password-field">
          <input
            className="auth-input"
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
            required
          />
          <button
            className="password-toggle"
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          >
            {showPassword ? "Sembunyikan" : "Tampilkan"}
          </button>
        </div>

        <button className="auth-submit" type="submit" disabled={pending}>
          {pending ? "Memverifikasi…" : "Masuk ke SUMMIT"}
        </button>
      </form>

      <p className="membership-note">Keanggotaan bersifat privat. Pendaftaran hanya menggunakan undangan resmi.</p>
      <Link className="back-link" href="/">Kembali ke halaman awal</Link>
    </section>
  );
}

function PasswordRecoveryCard({ onBack }: { onBack: () => void }) {
  const [state, action, pending] = useActionState(requestPasswordResetAction, emptyState);

  return (
    <section className="auth-card" aria-labelledby="recovery-title">
      <button className="text-button recovery-back" type="button" onClick={onBack}>← Kembali ke masuk</button>
      <p className="auth-eyebrow">Pemulihan akun</p>
      <h1 id="recovery-title">Atur ulang kata sandi</h1>
      <p className="auth-intro">Masukkan email yang digunakan pada akun SUMMIT. Kami akan mengirim tautan pemulihan jika akun tersebut terdaftar.</p>

      {state.error && <p className="form-message form-message-error" role="alert">{state.error}</p>}
      {state.success && <p className="form-message form-message-success" role="status">{state.success}</p>}

      {!state.success && (
        <form action={action} className="auth-form">
          <label className="field-label" htmlFor="recovery-email">Email</label>
          <input
            className="auth-input"
            id="recovery-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            required
          />
          <button className="auth-submit" type="submit" disabled={pending}>
            {pending ? "Mengirim…" : "Kirim tautan pemulihan"}
          </button>
        </form>
      )}
    </section>
  );
}
