"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { keluar } from "@/services/auth.service";

export default function LogoutButton() {
  const router = useRouter();

  async function onClick() {
    await keluar(createClient());
    router.push("/");
    router.refresh();
  }

  return (
    <button type="button" className="nav-link" onClick={onClick}>
      Keluar
    </button>
  );
}
