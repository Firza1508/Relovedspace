"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Field from "@/components/ui/Field";
import { keNomorLokal } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { pesanSupabase } from "@/lib/supabase/error-message";
import { normalisasiWhatsapp } from "@/lib/validators";
import { updateProfile } from "@/services/profile.service";
import type { Profile } from "@/types";

export default function ProfilForm({ profil }: { profil: Profile }) {
  const router = useRouter();
  const [nama, setNama] = useState(profil.nama);
  const [whatsapp, setWhatsapp] = useState(keNomorLokal(profil.whatsapp));
  const [prodi, setProdi] = useState(profil.prodi);
  const [errors, setErrors] = useState<{ nama?: string; whatsapp?: string }>({});
  const [pesan, setPesan] = useState<{ jenis: "ok" | "error"; teks: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    const wa = normalisasiWhatsapp(whatsapp.trim());
    const err: typeof errors = {};
    if (nama.trim().length < 3) err.nama = "Nama lengkap minimal 3 karakter";
    if (!wa) err.whatsapp = "Nomor WhatsApp tidak valid. Contoh: 081234567890";
    setErrors(err);
    setPesan(null);
    if (Object.keys(err).length || !wa) return;

    setLoading(true);
    try {
      await updateProfile(createClient(), profil.id, { nama: nama.trim(), whatsapp: wa, prodi: prodi.trim() });
      setPesan({ jenis: "ok", teks: "Profil berhasil disimpan." });
      router.refresh();
    } catch (e) {
      setPesan({ jenis: "error", teks: pesanSupabase(e, "Gagal menyimpan profil. Silakan coba lagi.") });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      {pesan && <div className={`alert alert-${pesan.jenis}`}>{pesan.teks}</div>}
      <Field id="nama" label="Nama lengkap" error={errors.nama}>
        <input id="nama" className="input" value={nama} onChange={(e) => setNama(e.target.value)} />
      </Field>
      <Field id="whatsapp" label="Nomor WhatsApp" error={errors.whatsapp}>
        <input id="whatsapp" type="tel" className="input" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
      </Field>
      <Field id="prodi" label="Program studi">
        <input id="prodi" className="input" value={prodi} onChange={(e) => setProdi(e.target.value)} />
      </Field>
      <button className="btn" disabled={loading}>
        {loading ? "Menyimpan..." : "Simpan perubahan"}
      </button>
    </form>
  );
}
