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

/** "2026-12-18" atau ISO timestamp → "18 Des 2026". */
export function formatDate(value: string): string {
  return format(parseISO(value), "d MMM yyyy", { locale: id });
}

/** ISO timestamp → "18 Des 2026, 14.05". */
export function formatDateTime(value: string): string {
  return format(parseISO(value), "d MMM yyyy, HH.mm", { locale: id });
}
