import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <div className="wrap page">
      <EmptyState judul="Halaman tidak ditemukan">
        <p style={{ marginBottom: 16 }}>Barang atau halaman yang kamu cari tidak ada.</p>
        <Link href="/" className="btn">
          Kembali ke beranda
        </Link>
      </EmptyState>
    </div>
  );
}
