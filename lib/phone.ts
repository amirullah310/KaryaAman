/**
 * Menormalkan nomor WhatsApp Indonesia ke format internasional tanpa "+",
 * misalnya "0812-3456-789" / "+62 812 3456 789" → "628123456789".
 * Format ini yang dipakai link wa.me. Mengembalikan null jika tidak valid.
 */
export function normalizeWhatsapp(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  let normalized: string;

  if (digits.startsWith("62")) normalized = digits;
  else if (digits.startsWith("0")) normalized = "62" + digits.slice(1);
  else if (digits.startsWith("8")) normalized = "62" + digits;
  else return null;

  // Nomor seluler Indonesia: 62 + 8xx + 7–11 digit lagi (total 10–13 digit setelah 62).
  return /^628\d{7,11}$/.test(normalized) ? normalized : null;
}

/** "6281234567890" → "0812 3456 7890" (untuk ditampilkan/dicetak di kontrak). */
export function formatWhatsappLocal(normalized: string): string {
  const local = "0" + normalized.replace(/^62/, "");
  return local.replace(/^(\d{4})(\d{4})(\d+)$/, "$1 $2 $3");
}

/** Teks kontak freelancer di kontrak: WhatsApp jika ada, jika tidak email akun. */
export function freelancerContactText(whatsapp: string | null, email?: string | null): string | null {
  if (whatsapp) return `WhatsApp ${formatWhatsappLocal(whatsapp)}`;
  return email ? `Email ${email}` : null;
}
