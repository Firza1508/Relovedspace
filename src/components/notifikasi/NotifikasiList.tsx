"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import EmptyState from "@/components/ui/EmptyState";
import { createClient } from "@/lib/supabase/client";
import { formatTanggalWaktu } from "@/lib/format";
import { pesanSupabase } from "@/lib/supabase/error-message";
import { getNotifikasi, tandaiDibaca, tandaiSemuaDibaca } from "@/services/notifikasi.service";
import type { Notifikasi } from "@/types";

export default function NotifikasiList({ userId, awal }: { userId: string; awal: Notifikasi[] }) {
  const router = useRouter();
  const [daftar, setDaftar] = useState(awal);
  const [galat, setGalat] = useState("");
  const [loading, setLoading] = useState(false);

  // Notifikasi baru muncul otomatis (realtime)
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`notif-list-${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifikasi", filter: `user_id=eq.${userId}` },
        () => getNotifikasi(supabase, userId).then(setDaftar).catch(() => {})
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const belumDibaca = daftar.filter((n) => !n.dibaca).length;

  async function buka(n: Notifikasi) {
    if (loading) return;
    setLoading(true);
    try {
      if (!n.dibaca) {
        await tandaiDibaca(createClient(), userId, n.id);
        setDaftar((d) => d.map((x) => (x.id === n.id ? { ...x, dibaca: true } : x)));
        window.dispatchEvent(new Event("notif-berubah"));
      }
      if (n.produkId) router.push(`/produk/${n.produkId}`);
    } catch (e) {
      setGalat(pesanSupabase(e, "Gagal memperbarui notifikasi. Silakan coba lagi."));
    } finally {
      setLoading(false);
    }
  }

  async function semua() {
    if (loading) return;
    setLoading(true);
    try {
      await tandaiSemuaDibaca(createClient(), userId);
      setDaftar((d) => d.map((x) => ({ ...x, dibaca: true })));
      window.dispatchEvent(new Event("notif-berubah"));
    } catch (e) {
      setGalat(pesanSupabase(e, "Gagal memperbarui notifikasi. Silakan coba lagi."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Notifikasi</h1>
        {belumDibaca > 0 && (
          <button className="btn btn-ghost btn-sm" onClick={semua} disabled={loading}>
            {loading ? "Memperbarui..." : "Tandai semua dibaca"}
          </button>
        )}
      </div>
      {galat && <div className="alert alert-error" style={{ marginBottom: 16 }}>{galat}</div>}
      {daftar.length === 0 ? (
        <EmptyState judul="Belum ada notifikasi">Kabar tentang barang jualanmu akan muncul di sini.</EmptyState>
      ) : (
        <ul className="notif-list">
          {daftar.map((n) => (
            <li key={n.id}>
              <button className={`notif${n.dibaca ? "" : " unread"}`} onClick={() => buka(n)} disabled={loading}>
                <span className="notif-dot" aria-hidden="true" />
                <span>
                  <span className="notif-title">{n.judul}</span>
                  <span style={{ display: "block" }}>{n.pesan}</span>
                  <span className="notif-time" style={{ display: "block" }}>{formatTanggalWaktu(n.createdAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
