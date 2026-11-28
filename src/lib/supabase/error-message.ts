export function pesanSupabase(error: unknown, fallback: string): string {
  const detail =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "";
  const code =
    error && typeof error === "object" && "code" in error
      ? String(error.code)
      : "";
  const gabungan = `${code} ${detail}`.toLowerCase();

  if (gabungan.includes("email_not_confirmed") || gabungan.includes("not confirmed")) {
    return "Silakan verifikasi email terlebih dahulu.";
  }
  if (gabungan.includes("invalid_credentials") || gabungan.includes("invalid login")) {
    return "Email atau kata sandi salah.";
  }
  if (
    code === "42501" ||
    /row-level security|permission denied|insufficient privilege|not authorized/.test(gabungan)
  ) {
    return "Akses ditolak oleh aturan keamanan. Pastikan Anda masuk dengan akun yang benar.";
  }
  if (/failed to fetch|fetch failed|network|load failed|timeout|econn|offline/.test(gabungan)) {
    return "Koneksi terputus. Periksa jaringan Anda lalu coba lagi.";
  }
  return fallback;
}
