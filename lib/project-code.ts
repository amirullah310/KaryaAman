import { randomInt } from "node:crypto";

/**
 * Alfabet kode proyek: angka & huruf besar TANPA karakter yang mudah tertukar
 * saat dibaca/didikte (0/O, 1/I/L). Kode muncul di watermark, PDF kontrak, dan
 * order Midtrans, jadi harus gampang dibaca manusia.
 */
export const PROJECT_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const PROJECT_CODE_LENGTH = 5;
export const PROJECT_CODE_PATTERN = /^KA-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{5}$/;

/**
 * Membuat kode proyek seperti `KA-7F3K2`.
 *
 * `randomInt` dari node:crypto memilih indeks secara acak kriptografis dan
 * merata (tanpa bias modulo). 31^5 ≈ 28,6 juta kombinasi; jika tetap bentrok,
 * pemanggil mencoba lagi karena kolom `projects.code` bersifat UNIQUE.
 *
 * `pickIndex` bisa diganti saat unit test agar hasilnya bisa ditebak.
 */
export function generateProjectCode(
  pickIndex: (max: number) => number = (max) => randomInt(max),
): string {
  let suffix = "";
  for (let i = 0; i < PROJECT_CODE_LENGTH; i++) {
    suffix += PROJECT_CODE_ALPHABET[pickIndex(PROJECT_CODE_ALPHABET.length)];
  }
  return `KA-${suffix}`;
}
