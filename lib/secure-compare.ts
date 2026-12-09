import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Membandingkan dua string rahasia dalam waktu konstan.
 *
 * Perbandingan biasa (`a === b`) berhenti di karakter pertama yang berbeda,
 * sehingga penyerang bisa menebak rahasia sedikit demi sedikit dengan mengukur
 * lama respons (timing attack). timingSafeEqual selalu memeriksa semua byte.
 *
 * Kedua sisi di-hash SHA-256 dulu agar panjangnya sama (timingSafeEqual
 * melempar error jika panjang berbeda) dan panjang rahasia tidak bocor.
 */
export function safeEqual(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}
