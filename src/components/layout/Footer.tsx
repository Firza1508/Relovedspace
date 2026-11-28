import { NAMA_APLIKASI } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <span>© {new Date().getFullYear()} {NAMA_APLIKASI}</span>
        <span>Jual beli barang bekas antar mahasiswa.</span>
      </div>
    </footer>
  );
}
