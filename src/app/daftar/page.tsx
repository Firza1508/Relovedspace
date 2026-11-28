import type { Metadata } from "next";
import DaftarForm from "@/components/auth/DaftarForm";

export const metadata: Metadata = { title: "Daftar" };

export default function DaftarPage() {
  return (
    <div className="auth">
      <div className="panel auth-card">
        <h1>Buat akun</h1>
        <p className="lead">Gunakan email kampus (.ac.id), akun yang sama dengan aplikasi ReLovedSpace.</p>
        <DaftarForm />
      </div>
    </div>
  );
}
