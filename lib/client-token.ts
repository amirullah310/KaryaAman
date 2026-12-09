import { createHash, randomBytes } from "node:crypto";

/**
 * Token klien = "kunci" link rahasia /p/[token]. Klien tidak punya akun, jadi
 * siapa pun yang memegang token dianggap klien proyek itu.
 *
 * - 32 byte acak dari CSPRNG (crypto.randomBytes) = 256 bit; mustahil ditebak.
 * - Encoding base64url (aman di URL, tanpa + / =) → selalu 43 karakter.
 * - Database HANYA menyimpan hash SHA-256-nya. Jika database bocor, penyerang
 *   tidak mendapat token yang bisa dipakai; token mentah hanya ditampilkan
 *   sekali ke freelancer saat dibuat.
 */
export const CLIENT_TOKEN_LENGTH = 43;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function hashClientToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateClientToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashClientToken(token) };
}

/**
 * Validasi format sebelum menyentuh database: menolak input sampah lebih awal
 * dan memastikan string aneh tidak pernah masuk ke query.
 */
export function isValidClientTokenFormat(token: string): boolean {
  return TOKEN_PATTERN.test(token);
}
