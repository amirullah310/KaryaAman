import { createHash } from "node:crypto";

/**
 * JSON kanonik: kunci objek diurutkan secara rekursif dan tanpa spasi.
 * Objek yang isinya sama SELALU menghasilkan string yang sama, apa pun urutan
 * kuncinya. Tanpa ini, {a:1,b:2} dan {b:2,a:1} akan punya hash berbeda.
 * Urutan elemen array dipertahankan (urutan daftar hasil itu bermakna).
 */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(",")}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined) // samakan perilaku dengan JSON.stringify
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`);
  return `{${entries.join(",")}}`;
}

/**
 * Sidik jari kontrak: SHA-256 dari JSON kanonik syarat kontrak.
 * Jika satu karakter syarat berubah, hash berubah total. Hash disimpan saat
 * kontrak dikirim dan dicocokkan lagi saat klien menyetujui.
 */
export function hashContractTerms(terms: unknown): string {
  return createHash("sha256").update(canonicalJson(terms)).digest("hex");
}

/** Kode verifikasi yang tercetak di PDF = 8 karakter pertama hash (huruf besar). */
export function verificationCode(termsHash: string): string {
  return termsHash.slice(0, 8).toUpperCase();
}
