"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { pesanSupabase } from "@/lib/supabase/error-message";
import { hapusProduk, ubahStatusTerjual } from "@/services/produk.service";

// Aksi pemilik barang: tandai terjual / tersedia kembali, dan hapus.
export default function ProdukActions({
  id,
  userId,
  terjual,
}: {
  id: number;
  userId: string;
  terjual: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState("");

  async function toggle() {
    if (loading) return;
    setLoading(true);
    setGalat("");
    try {
      await ubahStatusTerjual(createClient(), userId, id, !terjual);
      router.refresh();
    } catch (e) {
      setGalat(pesanSupabase(e, "Gagal mengubah status. Silakan coba lagi."));
    } finally {
      setLoading(false);
    }
  }

  async function hapus() {
    if (loading) return;
    if (!window.confirm("Hapus barang ini secara permanen?")) return;
    setLoading(true);
    setGalat("");
    try {
      await hapusProduk(createClient(), userId, id);
      router.push("/profil");
      router.refresh();
    } catch (e) {
      setGalat(pesanSupabase(e, "Gagal menghapus barang. Silakan coba lagi."));
      setLoading(false);
    }
  }

  return (
    <div className="owner-box">
      <strong>Barang ini milikmu</strong>
      {galat && <div className="alert alert-error">{galat}</div>}
      <div className="actions">
        <button className="btn btn-sm" onClick={toggle} disabled={loading}>
          {terjual ? "Tandai tersedia lagi" : "Tandai terjual"}
        </button>
        <button className="btn btn-danger btn-sm" onClick={hapus} disabled={loading}>
          Hapus
        </button>
      </div>
    </div>
  );
}
