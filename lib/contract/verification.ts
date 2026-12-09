// Dipisah dari hash.ts supaya bisa dipakai di komponen browser
// (hash.ts memakai node:crypto yang hanya ada di server).

/** Kode verifikasi yang tercetak di PDF = 8 karakter pertama hash (huruf besar). */
export function verificationCode(termsHash: string): string {
  return termsHash.slice(0, 8).toUpperCase();
}

export const VERIFICATION_CODE_PATTERN = /^[0-9A-F]{8}$/;
