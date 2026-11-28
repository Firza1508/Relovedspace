import Image from "next/image";
import Link from "next/link";
import { emojiKategori, keRupiah } from "@/lib/format";
import type { Produk } from "@/types";

export default function ProdukCard({ produk }: { produk: Produk }) {
  return (
    <Link href={`/produk/${produk.id}`} className={`card${produk.terjual ? " is-sold" : ""}`}>
      <div className="card-photo">
        {produk.fotoUrl ? (
          <Image src={produk.fotoUrl} alt={produk.nama} fill sizes="(max-width: 520px) 50vw, (max-width: 900px) 33vw, 260px" />
        ) : (
          <span aria-hidden="true">{emojiKategori(produk.kategori)}</span>
        )}
        {produk.terjual && <span className="tag tag-sold">Terjual</span>}
      </div>
      <div className="card-body">
        <span className="card-title">{produk.nama}</span>
        <span className="card-price">{keRupiah(produk.harga)}</span>
        <span className="card-meta">
          {produk.kondisi} · {produk.kategori}
        </span>
      </div>
    </Link>
  );
}
