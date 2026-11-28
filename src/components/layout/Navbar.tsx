import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/supabase/server";
import Logo from "./Logo";
import LogoutButton from "@/components/auth/LogoutButton";
import NavbarNotifCount from "@/components/notifikasi/NavbarNotifCount";

export default async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <Logo />
        <nav className="nav-links" aria-label="Navigasi utama">
          <Link href="/" className="nav-link">
            Jelajahi
          </Link>
          {user ? (
            <>
              <Link href="/jual" className="nav-link">
                Jual barang
              </Link>
              <Link href="/notifikasi" className="nav-link">
                Notifikasi
                <Suspense fallback={<span className="nav-badge nav-badge-pending" aria-hidden="true" />}>
                  <NavbarNotifCount userId={user.id} />
                </Suspense>
              </Link>
              <Link href="/profil" className="nav-link">
                Profil
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">
                Masuk
              </Link>
              <Link href="/daftar" className="btn btn-sm">
                Daftar
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
