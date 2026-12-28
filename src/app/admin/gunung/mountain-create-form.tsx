"use client";

import { useActionState, useState } from "react";
import { slugifyMountainName } from "@/lib/admin";
import { createMountainAction, type AdminFormState } from "./actions";

const initialState: AdminFormState = {};

export function MountainCreateForm() {
  const [state, formAction, pending] = useActionState(createMountainAction, initialState);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugEdited) {
      setSlug(slugifyMountainName(value));
    }
  }

  function handleSlugChange(value: string) {
    setSlugEdited(value.trim().length > 0);
    setSlug(value.toLocaleLowerCase("id").replace(/\s+/g, "-"));
  }

  return (
    <form action={formAction} className="plans-form">
      {state.error && (
        <p className="form-message form-message-error plans-field-wide" role="alert">
          {state.error}
        </p>
      )}

      <label className="plans-field">
        <span>Nama gunung</span>
        <input
          name="name"
          type="text"
          maxLength={120}
          required
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
          placeholder="Contoh: Gunung Ciremai"
        />
      </label>

      <label className="plans-field">
        <span>Slug URL</span>
        <input
          name="slug"
          type="text"
          maxLength={80}
          required
          value={slug}
          onChange={(event) => handleSlugChange(event.target.value)}
          placeholder="gunung-ciremai"
        />
        <small>Dipakai pada alamat <code>/gunung/slug</code>.</small>
      </label>

      <label className="plans-field">
        <span>Provinsi <em>opsional</em></span>
        <input name="province" type="text" maxLength={80} placeholder="Contoh: Jawa Barat" />
      </label>

      <label className="plans-field">
        <span>Kabupaten / Kota <em>opsional</em></span>
        <input name="regency" type="text" maxLength={80} placeholder="Contoh: Kuningan & Majalengka" />
      </label>

      <label className="plans-field">
        <span>Ketinggian (mdpl) <em>opsional</em></span>
        <input name="elevation_m" type="number" min={1} max={9000} placeholder="3078" />
      </label>

      <label className="plans-field">
        <span>Status katalog</span>
        <select name="status" defaultValue="published">
          <option value="published">Terpublikasi (tampil ke anggota)</option>
          <option value="draft">Draf (hanya dilihat admin)</option>
          <option value="archived">Diarsipkan</option>
        </select>
      </label>

      <label className="plans-field">
        <span>Latitude <em>opsional</em></span>
        <input name="latitude" type="number" step="any" min={-90} max={90} placeholder="-6.8925" />
      </label>

      <label className="plans-field">
        <span>Longitude <em>opsional</em></span>
        <input name="longitude" type="number" step="any" min={-180} max={180} placeholder="108.4067" />
      </label>

      <label className="plans-field plans-field-wide">
        <span>Deskripsi gunung <em>opsional</em></span>
        <textarea
          name="description"
          rows={3}
          maxLength={3000}
          placeholder="Ringkasan karakter gunung, akses umum, atau informasi penting."
        />
      </label>

      <div className="plans-form-footer">
        <p>Setelah gunung tersimpan, Anda dapat langsung menambahkan jalur pendakian dan sumber informasinya.</p>
        <button className="plans-primary-button" type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan Gunung"}
        </button>
      </div>
    </form>
  );
}
