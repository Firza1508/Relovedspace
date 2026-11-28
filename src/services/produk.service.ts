import type { SupabaseClient } from "@supabase/supabase-js";
import type { Produk, ProdukInput } from "@/types";
import { SEMUA } from "@/lib/constants";
import { getFotoUrl, hapusFoto } from "./storage.service";

// Tabel "produk": id, user_id, nama, harga, kategori, kondisi, deskripsi,
// penjual, alamat, nomor_wa, latitude, longitude, foto_path, terjual,
// created_at, updated_at, sold_at.

interface ProdukRow {
  id: number;
  user_id: string | null;
  nama: string | null;
  harga: number | string | null;
  kategori: string | null;
  kondisi: string | null;
  deskripsi: string | null;
  penjual: string | null;
  alamat: string | null;
  nomor_wa: string | null;
  latitude: number | null;
  longitude: number | null;
  foto_path: string | null;
  terjual: boolean | null;
  created_at: string | null;
  updated_at: string | null;
  sold_at: string | null;
}

function toProduk(supabase: SupabaseClient, row: ProdukRow): Produk {
  return {
    id: row.id,
    nama: row.nama ?? "",
    harga: Number(row.harga ?? 0),
    kategori: row.kategori ?? "",
    kondisi: row.kondisi ?? "",
    deskripsi: row.deskripsi ?? "",
    penjual: row.penjual ?? "",
    alamat: row.alamat ?? "",
    nomorWa: row.nomor_wa ?? "",
    latitude: row.latitude ?? null,
    longitude: row.longitude ?? null,
    fotoPath: row.foto_path ?? null,
    fotoUrl: getFotoUrl(supabase, row.foto_path ?? null),
    terjual: row.terjual ?? false,
    penjualId: row.user_id ?? null,
    createdAt: row.created_at ?? null,
    updatedAt: row.updated_at ?? null,
    soldAt: row.sold_at ?? null,
  };
}

async function pastikanPemilik(supabase: SupabaseClient, userId: string) {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw new Error(error.message);
  if (!user || user.id !== userId) throw new Error("Sesi akun tidak valid. Silakan masuk kembali.");
}

export interface FilterProduk {
  q?: string;
  kategori?: string;
  userId?: string;
  cursor?: number;
  limit?: number;
}

export async function getProdukList(
  supabase: SupabaseClient,
  filter: FilterProduk = {}
): Promise<Produk[]> {
  let query = supabase
    .from("produk")
    .select("id,user_id,nama,harga,kategori,kondisi,deskripsi,penjual,alamat,nomor_wa,latitude,longitude,foto_path,terjual,created_at,updated_at,sold_at")
    .order("id", { ascending: false })
    .limit(filter.limit ?? 24);

  if (filter.cursor) query = query.lt("id", filter.cursor);

  if (filter.kategori && filter.kategori !== SEMUA) {
    query = query.eq("kategori", filter.kategori);
  }
  if (filter.userId) {
    query = query.eq("user_id", filter.userId);
  }
  if (filter.q?.trim()) {
    // Hilangkan karakter yang bermakna khusus pada filter PostgREST
    const kata = filter.q.trim().replace(/[,()%*]/g, " ");
    query = query.or(`nama.ilike.%${kata}%,deskripsi.ilike.%${kata}%`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => toProduk(supabase, row));
}

export async function getProdukById(
  supabase: SupabaseClient,
  id: number
): Promise<Produk | null> {
  const { data, error } = await supabase
    .from("produk")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toProduk(supabase, data) : null;
}

export async function tambahProduk(
  supabase: SupabaseClient,
  userId: string,
  input: ProdukInput,
  remoteFotoPath: string
): Promise<Produk> {
  await pastikanPemilik(supabase, userId);
  if (!remoteFotoPath.startsWith(`${userId}/`)) {
    throw new Error("Path foto tidak sesuai dengan pengguna.");
  }

  const { data, error } = await supabase
    .from("produk")
    .insert({
      user_id: userId,
      nama: input.nama,
      harga: input.harga,
      kategori: input.kategori,
      kondisi: input.kondisi,
      deskripsi: input.deskripsi,
      penjual: input.penjual,
      alamat: input.alamat,
      nomor_wa: input.nomorWa,
      latitude: input.latitude,
      longitude: input.longitude,
      foto_path: remoteFotoPath,
      terjual: false,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return toProduk(supabase, data);
}

export async function ubahStatusTerjual(
  supabase: SupabaseClient,
  userId: string,
  id: number,
  terjual: boolean
): Promise<Produk> {
  await pastikanPemilik(supabase, userId);
  const { data, error } = await supabase
    .from("produk")
    .update({ terjual })
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return toProduk(supabase, data);
}

export async function hapusProduk(
  supabase: SupabaseClient,
  userId: string,
  id: number
): Promise<void> {
  await pastikanPemilik(supabase, userId);
  const { data, error } = await supabase
    .from("produk")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select();
  if (error) throw new Error(error.message);
  if (!data || data.length !== 1) {
    throw new Error("Produk tidak ditemukan atau Anda tidak memiliki akses.");
  }

  // Bersihkan foto di Storage (gagal hapus foto tidak membatalkan hapus produk)
  const fotoPath = data[0].foto_path as string | null;
  if (fotoPath) {
    try {
      await hapusFoto(supabase, userId, fotoPath);
    } catch {
      /* abaikan */
    }
  }
}
