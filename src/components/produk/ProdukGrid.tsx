import EmptyState from "@/components/ui/EmptyState";
import type { Produk } from "@/types";
import ProdukCard from "./ProdukCard";

export default function ProdukGrid({
  daftar,
  kosong = "Belum ada barang di sini",
}: {
  daftar: Produk[];
  kosong?: string;
}) {
  if (daftar.length === 0) return <EmptyState judul={kosong}>Coba kata kunci atau kategori lain.</EmptyState>;
  return (
    <div className="grid">
      {daftar.map((p) => (
        <ProdukCard key={p.id} produk={p} />
      ))}
    </div>
  );
}
