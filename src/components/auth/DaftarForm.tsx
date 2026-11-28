"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import Field from "@/components/ui/Field";
import { createClient } from "@/lib/supabase/client";
import { pesanSupabase } from "@/lib/supabase/error-message";
import { isEmailKampus, isPasswordKuat, normalisasiWhatsapp } from "@/lib/validators";
import { daftar } from "@/services/auth.service";

type Errors = Partial<Record<"nama" | "email" | "whatsapp" | "password" | "konfirmasi" | "setuju", string>>;

export default function DaftarForm() {
  const [nilai, setNilai] = useState({ nama: "", email: "", whatsapp: "", password: "", konfirmasi: "" });
  const [setuju, setSetuju] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [galat, setGalat] = useState("");
  const [sukses, setSukses] = useState(false);
  const [loading, setLoading] = useState(false);

  const ubah = (k: keyof typeof nilai) => (e: ChangeEvent<HTMLInputElement>) =>
    setNilai((n) => ({ ...n, [k]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    const nama = nilai.nama.trim();
    const email = nilai.email.trim();
    const wa = normalisasiWhatsapp(nilai.whatsapp.trim());

    const err: Errors = {};
    if (nama.length < 3) err.nama = "Nama lengkap minimal 3 karakter";
    if (!isEmailKampus(email)) err.email = "Gunakan email kampus yang valid (berakhiran .ac.id)";
    if (!wa) err.whatsapp = "Nomor WhatsApp tidak valid. Contoh: 081234567890";
    if (!isPasswordKuat(nilai.password)) err.password = "Minimal 8 karakter, kombinasi huruf dan angka";
    if (nilai.konfirmasi !== nilai.password) err.konfirmasi = "Konfirmasi kata sandi tidak sama";
    if (!setuju) err.setuju = "Anda harus menyetujui syarat dan ketentuan";
    setErrors(err);
    setGalat("");
    if (Object.keys(err).length || !wa) return;

    setLoading(true);
    try {
      await daftar(createClient(), { nama, email, whatsapp: wa, password: nilai.password });
      setSukses(true);
    } catch (e) {
      setGalat(pesanSupabase(e, "Pendaftaran gagal. Silakan coba lagi."));
    } finally {
      setLoading(false);
    }
  }

  if (sukses) {
    return (
      <div className="stack">
        <div className="alert alert-ok">Silakan periksa email untuk verifikasi akun.</div>
        <Link href="/login" className="btn btn-block">
          Ke halaman masuk
        </Link>
      </div>
    );
  }

  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      {galat && <div className="alert alert-error">{galat}</div>}
      <Field id="nama" label="Nama lengkap" error={errors.nama}>
        <input id="nama" className="input" autoComplete="name" value={nilai.nama} onChange={ubah("nama")} />
      </Field>
      <Field id="email" label="Email kampus" error={errors.email} hint="Contoh: nama@mahasiswa.kampus.ac.id">
        <input id="email" type="email" className="input" autoComplete="email" value={nilai.email} onChange={ubah("email")} />
      </Field>
      <Field id="whatsapp" label="Nomor WhatsApp" error={errors.whatsapp}>
        <input id="whatsapp" type="tel" className="input" autoComplete="tel" placeholder="081234567890" value={nilai.whatsapp} onChange={ubah("whatsapp")} />
      </Field>
      <Field id="password" label="Kata sandi" error={errors.password}>
        <input id="password" type="password" className="input" autoComplete="new-password" value={nilai.password} onChange={ubah("password")} />
      </Field>
      <Field id="konfirmasi" label="Konfirmasi kata sandi" error={errors.konfirmasi}>
        <input id="konfirmasi" type="password" className="input" autoComplete="new-password" value={nilai.konfirmasi} onChange={ubah("konfirmasi")} />
      </Field>
      <div>
        <label className="check">
          <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} />
          <span>Saya menyetujui syarat dan ketentuan ReLovedSpace.</span>
        </label>
        {errors.setuju && <span className="field-error">{errors.setuju}</span>}
      </div>
      <button className="btn btn-block" disabled={loading}>
        {loading ? "Mendaftarkan..." : "Daftar"}
      </button>
      <p className="switch-link">
        Sudah punya akun? <Link href="/login">Masuk</Link>
      </p>
    </form>
  );
}
