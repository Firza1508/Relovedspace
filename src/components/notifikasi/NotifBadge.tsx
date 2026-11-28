"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { jumlahBelumDibaca } from "@/services/notifikasi.service";

// Lencana jumlah notifikasi belum dibaca; diperbarui realtime.
export default function NotifBadge({ userId, awal }: { userId: string; awal: number }) {
  const [jumlah, setJumlah] = useState(awal);

  useEffect(() => {
    const supabase = createClient();
    const segarkan = () => jumlahBelumDibaca(supabase, userId).then(setJumlah);

    const channel = supabase
      .channel(`notif-badge-${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifikasi", filter: `user_id=eq.${userId}` },
        segarkan
      )
      .subscribe();

    window.addEventListener("notif-berubah", segarkan);
    return () => {
      window.removeEventListener("notif-berubah", segarkan);
      supabase.removeChannel(channel);
    };
  }, [userId]);

  if (jumlah <= 0) return null;
  return (
    <span className="nav-badge" aria-label={`${jumlah} notifikasi belum dibaca`}>
      {jumlah > 99 ? "99+" : jumlah}
    </span>
  );
}
