import type { Metadata } from "next";
import { redirect } from "next/navigation";
import JualForm from "@/components/produk/JualForm";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { getProfile } from "@/services/profile.service";

export const metadata: Metadata = { title: "Jual barang" };
export const dynamic = "force-dynamic";

export default async function JualPage() {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/jual");

  const profil = await getProfile(supabase, user.id).catch(() => null);
  const meta = user.user_metadata ?? {};

  return (
    <div className="wrap page">
      <div className="narrow">
        <div className="page-head">
          <h1>Jual barang</h1>
        </div>
        <div className="panel">
          <JualForm
            userId={user.id}
            namaPenjual={profil?.nama || meta.nama || user.email || ""}
            whatsappAwal={profil?.whatsapp || meta.whatsapp || ""}
          />
        </div>
      </div>
    </div>
  );
}
