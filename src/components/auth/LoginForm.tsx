"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import Field from "@/components/ui/Field";
import { createClient } from "@/lib/supabase/client";
import { pesanSupabase } from "@/lib/supabase/error-message";
import { isEmailValid } from "@/lib/validators";
import { masuk } from "@/services/auth.service";

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [galat, setGalat] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    const err: typeof errors = {};
    if (!email.trim()) err.email = "Email wajib diisi";
    else if (!isEmailValid(email.trim())) err.email = "Format email tidak valid";
    if (!password) err.password = "Kata sandi wajib diisi";
    setErrors(err);
    setGalat("");
    if (Object.keys(err).length) return;

    setLoading(true);
    try {
      await masuk(createClient(), email.trim(), password);
      const tujuan = params.get("next");
      router.push(tujuan && tujuan.startsWith("/") ? tujuan : "/");
      router.refresh();
    } catch (e) {
      setGalat(pesanSupabase(e, "Gagal masuk. Silakan coba lagi."));
      setLoading(false);
    }
  }

  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      {galat && <div className="alert alert-error">{galat}</div>}
      <Field id="email" label="Email" error={errors.email}>
        <input id="email" type="email" className="input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field id="password" label="Kata sandi" error={errors.password}>
        <input id="password" type="password" className="input" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      <button className="btn btn-block" disabled={loading}>
        {loading ? "Memproses..." : "Masuk"}
      </button>
      <p className="switch-link">
        Belum punya akun? <Link href="/daftar">Daftar di sini</Link>
      </p>
    </form>
  );
}
