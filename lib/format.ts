import { format, parseISO } from "date-fns";
import { id } from "date-fns/locale";

// Satu instance formatter dipakai ulang (membuat Intl.NumberFormat cukup mahal).
const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

/** 1500000 → "Rp 1.500.000" (uang selalu bilangan bulat Rupiah). */
export function formatRupiah(amount: number): string {
  return rupiahFormatter.format(amount);
}

/**
 * Tanggal kalender "2026-12-18" → "18 Des 2026".
 * Kolom `date` tidak punya jam/zona waktu, jadi aman diformat apa adanya.
 */
export function formatDate(value: string): string {
  return format(parseISO(value), "d MMM yyyy", { locale: id });
}

// Server Vercel berjalan di UTC, sedangkan pengguna di Indonesia. Timestamp
// (mis. waktu persetujuan kontrak) SELALU ditampilkan dalam WIB agar jam di
// PDF/halaman sama, di mana pun kode dijalankan.
const dateTimeWib = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** ISO timestamp → "18 Des 2026, 14.05" (WIB). */
export function formatDateTime(value: string): string {
  const parts = Object.fromEntries(
    dateTimeWib.formatToParts(new Date(value)).map((p) => [p.type, p.value]),
  );
  return `${parts.day} ${parts.month} ${parts.year}, ${parts.hour}.${parts.minute}`;
}

/** Tanggal hari ini (WIB) dalam format "yyyy-MM-dd", untuk nilai awal input tanggal. */
export function todayWib(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
}
