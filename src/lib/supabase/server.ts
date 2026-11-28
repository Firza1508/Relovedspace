import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { cache } from "react";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";

// Dipakai di Server Component dan Server Action.
export const createClient = cache(async () => {
  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(list: Parameters<SetAllCookies>[0]) {
        try {
          list.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Dipanggil dari Server Component: aman diabaikan,
          // sesi diperbarui oleh middleware.
        }
      },
    },
  });
});

export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
});
