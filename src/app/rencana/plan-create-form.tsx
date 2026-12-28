"use client";

import { useActionState, useMemo, useState } from "react";
import type { createPlanAction } from "./actions";

type MountainOption = { id: string; name: string; province: string | null };
type RouteOption = { id: string; mountain_id: string; name: string };

export function PlanCreateForm({
  mountains,
  routes,
  action,
  initial,
}: {
  mountains: MountainOption[];
  routes: RouteOption[];
  action: typeof createPlanAction;
  initial?: { id: string; title: string; mountain_id: string; route_id: string | null; start_date: string; end_date: string; max_members: number; notes: string | null };
}) {
  const [selectedMountainId, setSelectedMountainId] = useState(initial?.mountain_id ?? "");
  const [selectedRouteId, setSelectedRouteId] = useState(initial?.route_id ?? "");
  const [, formAction, pending] = useActionState(async (_state: null, formData: FormData) => {
    await action(formData);
    return null;
  }, null);

  const filteredRoutes = useMemo(
    () => (selectedMountainId ? routes.filter((route) => route.mountain_id === selectedMountainId) : []),
    [routes, selectedMountainId],
  );

  function handleMountainChange(nextMountainId: string) {
    setSelectedMountainId(nextMountainId);
    if (!routes.some((route) => route.id === selectedRouteId && route.mountain_id === nextMountainId)) {
      setSelectedRouteId("");
    }
  }

  return (
    <form action={formAction} className="plans-form">
      {initial && <input type="hidden" name="plan_id" value={initial.id} />}
      <label className="plans-field">
        <span>Nama rencana</span>
        <input name="title" type="text" maxLength={90} required defaultValue={initial?.title} placeholder="Contoh: Pendakian akhir pekan" />
      </label>
      <label className="plans-field">
        <span>Gunung</span>
        <select
          name="mountain_id"
          required
          value={selectedMountainId}
          onChange={(event) => handleMountainChange(event.target.value)}
        >
          <option value="" disabled>Pilih gunung terverifikasi</option>
          {mountains.map((mountain) => (
            <option key={mountain.id} value={mountain.id}>
              {mountain.name}{mountain.province ? ` · ${mountain.province}` : ""}
            </option>
          ))}
        </select>
      </label>
      <label className="plans-field">
        <span>Jalur pendakian <em>opsional</em></span>
        <select
          name="route_id"
          value={selectedRouteId}
          onChange={(event) => setSelectedRouteId(event.target.value)}
        >
          <option value="">
            {selectedMountainId ? "Belum menentukan jalur" : "Pilih gunung terlebih dahulu"}
          </option>
          {filteredRoutes.map((route) => (
            <option key={route.id} value={route.id}>{route.name}</option>
          ))}
        </select>
      </label>
      <label className="plans-field"><span>Tanggal mulai</span><input name="start_date" type="date" defaultValue={initial?.start_date} required /></label>
      <label className="plans-field"><span>Tanggal selesai</span><input name="end_date" type="date" defaultValue={initial?.end_date} required /></label>
      <label className="plans-field"><span>Batas anggota</span><input name="max_members" type="number" min={1} max={30} defaultValue={initial?.max_members ?? 4} required /><small>Termasuk kamu, maksimal 30 orang.</small></label>
      <label className="plans-field plans-field-wide"><span>Catatan perjalanan <em>opsional</em></span><textarea name="notes" rows={3} maxLength={1000} defaultValue={initial?.notes ?? ""} placeholder="Titik kumpul atau hal yang perlu disiapkan bersama" /></label>
      <div className="plans-form-footer"><p>{initial ? "Perubahan akan terlihat pada rencana rombongan." : "Rencana bersifat privat. Kode rombongan dibuat otomatis saat rencana disimpan."}</p><button className="plans-primary-button" type="submit" disabled={pending}>{pending ? "Menyimpan…" : initial ? "Simpan Perubahan" : "Simpan Rencana"}</button></div>
    </form>
  );
}
