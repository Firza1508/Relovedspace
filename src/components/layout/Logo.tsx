import Link from "next/link";
import { NAMA_APLIKASI } from "@/lib/constants";

export default function Logo() {
  return (
    <Link href="/" className="brand" aria-label={`${NAMA_APLIKASI}, ke beranda`}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="#40c2fd" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 11a8 8 0 0 0-14.5-4.6M4 4v3.4h3.4" />
          <path d="M4 13a8 8 0 0 0 14.5 4.6M20 20v-3.4h-3.4" />
        </svg>
      </span>
      {NAMA_APLIKASI}
    </Link>
  );
}
