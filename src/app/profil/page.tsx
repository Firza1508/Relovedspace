import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ProfilForm from "@/components/profil/ProfilForm";
import ProdukGrid from "@/components/produk/ProdukGrid";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { getProdukList } from "@/services/produk.service";
import { getProfile } from "@/services/profile.service";
import type { Produk, Profile } from "@/types";

export const metadata: Metadata = { title: "Profil" };
export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profil");

  const meta = user.user_metadata ?? {};
  const profil: Profile = (await getProfile(supabase, user.id).catch(() => null)) ?? {
    id: user.id,
    nama: meta.nama ?? "",
    whatsapp: meta.whatsapp ?? "",
    prodi: "",
  };
  let produkSaya: Produk[] = [];
  try {
    produkSaya = await getProdukList(supabase, { userId: user.id });
  } catch {
    /* tampilkan daftar kosong */
  }

  const inisial = (profil.nama || user.email || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="wrap page">
      <div className="narrow">
        <div className="profile-head">
          <div className="avatar" aria-hidden="true">{inisial}</div>
          <div>
            <h1 style={{ fontSize: 28 }}>{profil.nama || "Profil saya"}</h1>
            <p className="muted">{user.email}</p>
          </div>
        </div>
        <div className="panel" style={{ marginTop: 24 }}>
          <ProfilForm profil={profil} />
        </div>
      </div>

      <h2 className="section-title">Barang saya</h2>
      <ProdukGrid daftar={produkSaya} kosong="Kamu belum memasang barang" />
    </div>
  );
}
