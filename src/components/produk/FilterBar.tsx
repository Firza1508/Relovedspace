"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DAFTAR_KATEGORI, SEMUA } from "@/lib/constants";
import { emojiKategori } from "@/lib/format";

// Pencarian dan filter kategori disimpan di URL (?q=...&kategori=...)
// supaya hasilnya bisa dibagikan dan diproses di server.
export function useFilterUrl() {
  const router = useRouter();
  const pathname = usePathname();
  return (q: string, kategori: string) => {
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (kategori && kategori !== SEMUA) p.set("kategori", kategori);
    const qs = p.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };
}

export function SearchBox({ q, kategori }: { q: string; kategori: string }) {
  const [teks, setTeks] = useState(q);
  const terapkan = useFilterUrl();

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    terapkan(teks, kategori);
  }

  return (
    <form className="search" onSubmit={onSubmit} role="search">
      <input
        type="search"
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        placeholder="Cari buku, kalkulator, sepatu..."
        aria-label="Cari barang"
      />
      <button className="btn btn-blue">Cari</button>
    </form>
  );
}

export function KategoriChips({ q, kategori }: { q: string; kategori: string }) {
  const terapkan = useFilterUrl();
  return (
    <div className="chips" role="group" aria-label="Filter kategori">
      {[SEMUA, ...DAFTAR_KATEGORI].map((k) => (
        <button key={k} className="chip" aria-pressed={kategori === k} onClick={() => terapkan(q, k)}>
          {k !== SEMUA && <span aria-hidden="true">{emojiKategori(k)}</span>}
          {k}
        </button>
      ))}
    </div>
  );
}
