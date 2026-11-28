import type { SupabaseClient } from "@supabase/supabase-js";
import { BUCKET_FOTO, EKSTENSI_FOTO, MAKS_UKURAN_FOTO } from "@/lib/constants";

// Bucket "produk-images", path "<userId>/<uuid>.<ext>" (sama dengan aplikasi).

export function getFotoUrl(supabase: SupabaseClient, path: string | null): string | null {
  if (!path) return null;
  return supabase.storage.from(BUCKET_FOTO).getPublicUrl(path).data.publicUrl;
}

export async function uploadFoto(
  supabase: SupabaseClient,
  userId: string,
  file: File
): Promise<string> {
  if (file.size <= 0 || file.size > MAKS_UKURAN_FOTO) {
    throw new Error("Ukuran foto harus maksimal 5 MB.");
  }
  const ekstensi = (file.name.split(".").pop() ?? "").toLowerCase();
  if (!EKSTENSI_FOTO.includes(ekstensi)) {
    throw new Error("Format foto tidak didukung (gunakan JPG, PNG, atau WebP).");
  }

  const remotePath = `${userId}/${crypto.randomUUID()}.${ekstensi}`;
  const { error } = await supabase.storage
    .from(BUCKET_FOTO)
    .upload(remotePath, file, { upsert: false, contentType: file.type || undefined });
  if (error) throw new Error(error.message);
  return remotePath;
}

export async function hapusFoto(
  supabase: SupabaseClient,
  userId: string,
  remotePath: string
): Promise<void> {
  if (!remotePath.startsWith(`${userId}/`)) {
    throw new Error("Anda tidak memiliki akses ke foto ini.");
  }
  const { error } = await supabase.storage.from(BUCKET_FOTO).remove([remotePath]);
  if (error) throw new Error(error.message);
}
