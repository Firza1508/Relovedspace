// Aturan validasi disamakan dengan Validator.kt pada aplikasi Android.

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmailValid(email: string): boolean {
  return POLA_EMAIL.test(email);
}

// Email kampus: format valid dan berakhiran .ac.id
export function isEmailKampus(email: string): boolean {
  return isEmailValid(email) && email.toLowerCase().endsWith(".ac.id");
}

/**
 * Mengubah nomor WhatsApp ke format internasional tanpa plus
 * (contoh: 6281234567890). Mengembalikan null jika tidak valid.
 */
export function normalisasiWhatsapp(input: string): string | null {
  const bersih = input.replace(/[\s\-()]/g, "");
  let angka: string;
  if (bersih.startsWith("+62")) angka = bersih.slice(1);
  else if (bersih.startsWith("62")) angka = bersih;
  else if (bersih.startsWith("0")) angka = "62" + bersih.slice(1);
  else return null;

  if (!/^\d+$/.test(angka)) return null;
  if (!angka.startsWith("628")) return null;
  if (angka.length < 11 || angka.length > 14) return null;
  return angka;
}

// Minimal 8 karakter, mengandung huruf dan angka
export function isPasswordKuat(password: string): boolean {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}
