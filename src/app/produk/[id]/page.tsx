import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import ProdukActions from "@/components/produk/ProdukActions";
import { PESAN_WHATSAPP } from "@/lib/constants";
import { emojiKategori, formatTanggal, formatTanggalWaktu, keRupiah } from "@/lib/format";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { getProdukById } from "@/services/produk.service";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

const muat = cache(async (idTeks: string) => {
  const id = Number(idTeks);
  if (!Number.isInteger(id) || id <= 0) return { produk: null, userId: null };
  const supabase = await createClient();
  const [produk, user] = await Promise.all([getProdukById(supabase, id), getCurrentUser()]);
  return { produk, userId: user?.id ?? null };
});

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  try {
    const { produk } = await muat(id);
    return { title: produk?.nama ?? "Barang tidak ditemukan" };
  } catch {
    return { title: "Detail barang" };
  }
}

export default async function DetailProdukPage({ params }: Params) {
  const { id } = await params;
  const { produk, userId } = await muat(id);
  if (!produk) notFound();

  const milikSaya = !!userId && produk.penjualId === userId;
  const linkWa = produk.nomorWa
    ? `https://wa.me/${produk.nomorWa}?text=${encodeURIComponent(PESAN_WHATSAPP)}`
    : null;
  const linkPeta =
    produk.latitude != null && produk.longitude != null
      ? `https://www.google.com/maps?q=${produk.latitude},${produk.longitude}`
      : produk.alamat
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(produk.alamat)}`
        : null;

  return (
    <div className="wrap page">
      <Link href="/" className="crumb">
        ← Kembali ke beranda
      </Link>

      <div className="detail">
        <div className="detail-photo">
          {produk.fotoUrl ? (
            <Image src={produk.fotoUrl} alt={produk.nama} fill sizes="(max-width: 820px) 100vw, 55vw" priority />
          ) : (
            <span aria-hidden="true">{emojiKategori(produk.kategori)}</span>
          )}
        </div>

        <div className="detail-info">
          <div className="tags">
            <span className="tag">{produk.kategori}</span>
            <span className="tag">{produk.kondisi}</span>
            {produk.terjual ? <span className="tag tag-sold">Terjual</span> : <span className="tag tag-ok">Tersedia</span>}
          </div>

          <h1>{produk.nama}</h1>
          <p className="detail-price">{keRupiah(produk.harga)}</p>

          <p className="desc">{produk.deskripsi}</p>

          <dl className="spec">
            <dt>Penjual</dt>
            <dd>{produk.penjual || "-"}</dd>
            <dt>Lokasi COD</dt>
            <dd>{produk.alamat || "-"}</dd>
            <dt>Diposting</dt>
            <dd>{formatTanggal(produk.createdAt)}</dd>
            {produk.terjual && (
              <>
                <dt>Terjual</dt>
                <dd>{formatTanggalWaktu(produk.soldAt)}</dd>
              </>
            )}
          </dl>

          {milikSaya && userId ? (
            <ProdukActions id={produk.id} userId={userId} terjual={produk.terjual} />
          ) : (
            <div className="actions">
              {linkWa && !produk.terjual && (
                <a className="btn btn-wa" href={linkWa} target="_blank" rel="noopener noreferrer">
                  Hubungi via WhatsApp
                </a>
              )}
              {linkPeta && (
                <a className="btn btn-ghost" href={linkPeta} target="_blank" rel="noopener noreferrer">
                  Lihat lokasi
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
