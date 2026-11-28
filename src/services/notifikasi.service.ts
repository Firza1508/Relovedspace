import type { SupabaseClient } from "@supabase/supabase-js";
import type { Notifikasi } from "@/types";

// Tabel "notifikasi": id, user_id, produk_id, judul, pesan, tipe, dibaca, created_at.

interface NotifikasiRow {
  id: number;
  user_id: string | null;
  produk_id: number | null;
  judul: string | null;
  pesan: string | null;
  tipe: string | null;
  dibaca: boolean | null;
  created_at: string | null;
}

export function toNotifikasi(row: NotifikasiRow): Notifikasi {
  return {
    id: Number(row.id),
    userId: row.user_id ?? "",
    produkId: row.produk_id ?? null,
    judul: row.judul ?? "",
    pesan: row.pesan ?? "",
    tipe: row.tipe ?? "produk_terjual",
    dibaca: row.dibaca ?? false,
    createdAt: row.created_at ?? null,
  };
}

export async function getNotifikasi(
  supabase: SupabaseClient,
  userId: string
): Promise<Notifikasi[]> {
  const { data, error } = await supabase
    .from("notifikasi")
    .select("*")
    .eq("user_id", userId)
    .order("id", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(toNotifikasi);
}

export async function jumlahBelumDibaca(
  supabase: SupabaseClient,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("notifikasi")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("dibaca", false);
  if (error) return 0;
  return count ?? 0;
}

export async function tandaiDibaca(
  supabase: SupabaseClient,
  userId: string,
  id: number
): Promise<void> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(authError.message);
  if (!user || user.id !== userId) throw new Error("Sesi akun tidak valid. Silakan masuk kembali.");

  const { error } = await supabase
    .from("notifikasi")
    .update({ dibaca: true })
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
}

export async function tandaiSemuaDibaca(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(authError.message);
  if (!user || user.id !== userId) throw new Error("Sesi akun tidak valid. Silakan masuk kembali.");

  const { error } = await supabase
    .from("notifikasi")
    .update({ dibaca: true })
    .eq("user_id", userId)
    .eq("dibaca", false);
  if (error) throw new Error(error.message);
}
