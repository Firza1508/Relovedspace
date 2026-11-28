// Model data. Nama kolom Supabase (snake_case) dipetakan ke camelCase
// agar sama dengan model Produk / Notifikasi / Profile pada aplikasi Android.

export interface Produk {
  id: number;
  nama: string;
  harga: number;
  kategori: string;
  kondisi: string;
  deskripsi: string;
  penjual: string;
  alamat: string;
  nomorWa: string;
  latitude: number | null;
  longitude: number | null;
  fotoPath: string | null;
  fotoUrl: string | null;
  terjual: boolean;
  penjualId: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  soldAt: string | null;
}

export interface Profile {
  id: string;
  nama: string;
  whatsapp: string;
  prodi: string;
}

export interface Notifikasi {
  id: number;
  userId: string;
  produkId: number | null;
  judul: string;
  pesan: string;
  tipe: string;
  dibaca: boolean;
  createdAt: string | null;
}

export interface ProdukInput {
  nama: string;
  harga: number;
  kategori: string;
  kondisi: string;
  deskripsi: string;
  penjual: string;
  alamat: string;
  nomorWa: string;
  latitude: number | null;
  longitude: number | null;
}
