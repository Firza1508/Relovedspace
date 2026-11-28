import Link from "next/link";
import { KategoriChips, SearchBox } from "@/components/produk/FilterBar";
import ProdukGrid from "@/components/produk/ProdukGrid";
import { SEMUA } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { getProdukList } from "@/services/produk.service";
import type { Produk } from "@/types";

export const dynamic = "force-dynamic";

export default async function BerandaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string; cursor?: string }>;
}) {
  const { q = "", kategori = SEMUA, cursor } = await searchParams;
  const cursorId = Number(cursor);

  const supabase = await createClient();
  let daftar: Produk[] = [];
  let galat = "";
  try {
    daftar = await getProdukList(supabase, {
      q,
      kategori,
      limit: 25,
      ...(Number.isInteger(cursorId) && cursorId > 0 ? { cursor: cursorId } : {}),
    });
  } catch (e) {
    galat = e instanceof Error ? e.message : "Gagal memuat barang.";
  }

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>Barang bekas kampus yang masih layak dicintai.</h1>
          <p>Temukan buku kuliah, kalkulator, sepatu, dan lainnya dari sesama mahasiswa. Hemat, dan barangnya tidak berakhir sia-sia.</p>
          <SearchBox q={q} kategori={kategori} />
        </div>
      </section>

      <div className="wrap">
        <KategoriChips q={q} kategori={kategori} />
        {galat ? (
          <div className="alert alert-error">Tidak bisa memuat barang: {galat}</div>
        ) : (
          <>
            <ProdukGrid daftar={daftar.slice(0, 24)} kosong={q || kategori !== SEMUA ? "Barang tidak ditemukan" : "Belum ada barang"} />
            {daftar.length > 24 && (
              <div className="load-more">
                <Link
                  className="btn btn-ghost"
                  href={`/?${new URLSearchParams({ ...(q ? { q } : {}), ...(kategori !== SEMUA ? { kategori } : {}), cursor: String(daftar[23].id) })}`}
                >
                  Muat lebih banyak
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
