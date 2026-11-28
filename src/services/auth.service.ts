import type { SupabaseClient } from "@supabase/supabase-js";

export async function masuk(supabase: SupabaseClient, email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (!error) return;

  if (error.code === "email_not_confirmed" || /not confirmed/i.test(error.message)) {
    throw new Error("Silakan verifikasi email terlebih dahulu.");
  }
  if (error.code === "invalid_credentials" || /invalid login/i.test(error.message)) {
    throw new Error("Email atau kata sandi salah.");
  }
  throw new Error(error.message);
}

// Metadata "nama" dan "whatsapp" sama dengan yang dikirim aplikasi Android,
// sehingga trigger/tabel profiles di Supabase terisi dengan cara yang sama.
export async function daftar(
  supabase: SupabaseClient,
  nilai: { nama: string; email: string; whatsapp: string; password: string }
) {
  const { error } = await supabase.auth.signUp({
    email: nilai.email,
    password: nilai.password,
    options: {
      data: { nama: nilai.nama, whatsapp: nilai.whatsapp },
      emailRedirectTo: `${window.location.origin}/login`,
    },
  });
  if (error) throw new Error(error.message);
}

export async function keluar(supabase: SupabaseClient) {
  await supabase.auth.signOut();
}
