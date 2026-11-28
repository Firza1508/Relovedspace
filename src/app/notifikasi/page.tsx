import type { Metadata } from "next";
import { redirect } from "next/navigation";
import NotifikasiList from "@/components/notifikasi/NotifikasiList";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { getNotifikasi } from "@/services/notifikasi.service";
import type { Notifikasi } from "@/types";

export const metadata: Metadata = { title: "Notifikasi" };
export const dynamic = "force-dynamic";

export default async function NotifikasiPage() {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/notifikasi");

  let awal: Notifikasi[] = [];
  try {
    awal = await getNotifikasi(supabase, user.id);
  } catch {
    /* tampilkan kosong */
  }

  return (
    <div className="wrap page">
      <div className="narrow">
        <NotifikasiList userId={user.id} awal={awal} />
      </div>
    </div>
  );
}
