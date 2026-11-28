import { createClient } from "@/lib/supabase/server";
import { jumlahBelumDibaca } from "@/services/notifikasi.service";
import NotifBadge from "./NotifBadge";

export default async function NavbarNotifCount({ userId }: { userId: string }) {
  const supabase = await createClient();
  const awal = await jumlahBelumDibaca(supabase, userId);
  return <NotifBadge userId={userId} awal={awal} />;
}
