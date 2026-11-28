import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <div className="auth">
      <div className="panel auth-card">
        <h1>Masuk</h1>
        <p className="lead">Lanjutkan jual beli barang bekas di kampusmu.</p>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
