"use client";

import { useActionState } from "react";
import { joinPlanByCodeAction, type PlanActionState } from "./actions";

const initialState: PlanActionState = {};

export function PlanJoinForm() {
  const [state, formAction, pending] = useActionState(joinPlanByCodeAction, initialState);

  return (
    <form action={formAction} className="plan-join-form">
      <div className="plan-join-copy">
        <p className="auth-eyebrow">Gabung rombongan</p>
        <h2>Punya kode rencana?</h2>
        <p>Masukkan kode unik dari ketua rombongan. Hanya rencana berstatus persiapan dengan kode aktif dan kuota tersedia yang dapat diikuti.</p>
      </div>

      {state.error && (
        <p className="form-message form-message-error plan-join-message" role="alert">
          {state.error}
        </p>
      )}

      <div className="plan-join-controls">
        <label className="sr-only" htmlFor="join-code-input">Kode rencana</label>
        <input
          id="join-code-input"
          className="plan-join-input"
          name="join_code"
          type="text"
          maxLength={24}
          autoCapitalize="characters"
          autoComplete="off"
          placeholder="Masukkan kode rencana"
          required
        />
        <button className="plans-primary-button" type="submit" disabled={pending}>
          {pending ? "Memeriksa…" : "Gabung Rencana"}
        </button>
      </div>
    </form>
  );
}
