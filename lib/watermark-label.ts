/*
 * Fungsi murni untuk teks watermark. Dipisah dari lib/watermark.ts (yang
 * memakai sharp/pdf-lib) supaya mudah diuji unit tanpa memproses gambar.
 */

/**
 * Escape karakter khusus XML: & < > " '
 *
 * Kenapa wajib: nama klien diketik pengguna lalu dimasukkan ke markup teks
 * (Pango markup di sharp, mirip XML). Tanpa escape, nama seperti
 * `Kopi <b>Senja` atau `A & B` membuat render gagal, dan markup sengaja
 * (mis. `<span size="1">`) bisa dipakai untuk "menyembunyikan" watermark.
 * `&` harus diganti PERTAMA agar hasil escape lain tidak ter-escape dua kali.
 */
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Panjang maksimal nama klien di watermark agar satu tile tidak terlalu lebar. */
const MAX_CLIENT_NAME = 40;

/** Format dd/MM/yyyy menurut zona waktu WIB (Asia/Jakarta). */
export function formatWatermarkDate(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("day")}/${get("month")}/${get("year")}`;
}

/**
 * Label watermark: "PREVIEW • {klien} • {kode proyek} • {tanggal}".
 * Nama klien ikut dicantumkan agar preview yang bocor bisa dilacak sumbernya.
 * Hasilnya BELUM di-escape; escape dilakukan tepat sebelum masuk markup.
 */
export function buildWatermarkLabel(clientName: string, projectCode: string, date: Date): string {
  // Rapikan spasi/baris baru supaya watermark tetap satu baris.
  const name = clientName.replace(/\s+/g, " ").trim();
  const shortName = name.length > MAX_CLIENT_NAME ? `${name.slice(0, MAX_CLIENT_NAME - 1)}…` : name;
  return ["PREVIEW", shortName, projectCode, formatWatermarkDate(date)].filter(Boolean).join(" • ");
}
