const ZONA = "Asia/Jakarta";

export function keRupiah(nilai: number): string {
  return "Rp" + new Intl.NumberFormat("id-ID").format(nilai);
}

export function formatTanggal(timestamp: string | null | undefined): string {
  if (!timestamp) return "-";
  const d = new Date(timestamp);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: ZONA,
  }).format(d);
}

export function formatTanggalWaktu(timestamp: string | null | undefined): string {
  if (!timestamp) return "-";
  const d = new Date(timestamp);
  if (Number.isNaN(d.getTime())) return "-";
  const teks = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: ZONA,
  }).format(d);
  return `${teks} WIB`;
}

export function emojiKategori(kategori: string): string {
  switch (kategori) {
    case "Buku":
      return "📘";
    case "Elektronik":
      return "🔌";
    case "Pakaian":
      return "👕";
    case "Sepatu":
      return "👟";
    default:
      return "📦";
  }
}

// 6281234567890 -> 081234567890
export function keNomorLokal(nomor: string): string {
  return nomor.startsWith("62") ? "0" + nomor.slice(2) : nomor;
}
