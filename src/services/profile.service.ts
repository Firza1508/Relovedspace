import type { SupabaseClient } from "@supabase/supabase-js";
import type { Profile } from "@/types";

// Tabel "profiles": id (= auth.users.id), nama, whatsapp, prodi.

export async function getProfile(
  supabase: SupabaseClient,
  userId: string
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  return {
    id: data.id ?? userId,
    nama: data.nama ?? "",
    whatsapp: data.whatsapp ?? "",
    prodi: data.prodi ?? "",
  };
}

export async function updateProfile(
  supabase: SupabaseClient,
  userId: string,
  nilai: { nama: string; whatsapp: string; prodi: string }
): Promise<void> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(authError.message);
  if (!user || user.id !== userId) throw new Error("Sesi akun tidak valid. Silakan masuk kembali.");

  const { data, error } = await supabase
    .from("profiles")
    .update(nilai)
    .eq("id", userId)
    .select();
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("Profil tidak ditemukan.");
}
