import { z } from "zod";
import { normalizeWhatsapp } from "./phone";

// Skema zod bersama: dipakai di form (validasi cepat di browser) DAN di server
// action (validasi yang sebenarnya — input dari browser tidak pernah dipercaya).

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Format email tidak valid."));

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Kata sandi wajib diisi."),
});
export type SignInInput = z.infer<typeof signInSchema>;

export const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(120, "Nama maksimal 120 karakter."),
  email,
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72, "Kata sandi maksimal 72 karakter."),
});
export type SignUpInput = z.infer<typeof signUpSchema>;

// ---------- Helper ----------
// Field angka dari form datang sebagai string ("1.500.000"); setelah diparse
// menjadi number. Skema menerima keduanya supaya hasil parse bisa diparse ulang
// di server action dengan skema yang sama.

/** Bilangan bulat dari input teks; semua karakter non-digit dibuang. */
function integerField(opts: { min: number; max: number; required: string; minMsg: string; maxMsg: string }) {
  return z
    .union([z.string(), z.number()])
    .transform((v) => String(v).replace(/\D/g, ""))
    .pipe(z.string().min(1, opts.required))
    .transform(Number)
    .pipe(z.number().int().min(opts.min, opts.minMsg).max(opts.max, opts.maxMsg));
}

/** Teks opsional: string kosong disimpan sebagai null. */
function optionalText(max: number, maxMsg: string) {
  return z
    .union([z.string(), z.null()])
    .transform((v) => (v ?? "").trim())
    .pipe(z.string().max(max, maxMsg))
    .transform((v) => (v === "" ? null : v));
}

// ---------- Proyek (PRD F2) ----------
export const projectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul minimal 3 karakter.")
    .max(120, "Judul maksimal 120 karakter."),
  clientName: z
    .string()
    .trim()
    .min(2, "Nama klien minimal 2 karakter.")
    .max(120, "Nama klien maksimal 120 karakter."),
  clientContact: optionalText(120, "Kontak maksimal 120 karakter."),
  price: integerField({
    min: 1000,
    max: 1_000_000_000,
    required: "Harga wajib diisi.",
    minMsg: "Harga minimal Rp1.000.",
    maxMsg: "Harga terlalu besar.",
  }),
  deadline: z
    .union([z.string(), z.null()])
    .transform((v) => (v ?? "").trim())
    .pipe(z.union([z.literal(""), z.iso.date("Tanggal tidak valid.")]))
    .transform((v) => (v === "" ? null : v)),
  maxRevisions: integerField({
    min: 0,
    max: 10,
    required: "Batas revisi wajib diisi.",
    minMsg: "Batas revisi minimal 0.",
    maxMsg: "Batas revisi maksimal 10.",
  }),
  extraRevisionFee: integerField({
    min: 0,
    max: 1_000_000_000,
    required: "Isi 0 jika revisi tambahan tidak dibuka.",
    minMsg: "Biaya tidak boleh negatif.",
    maxMsg: "Biaya terlalu besar.",
  }),
});
export type ProjectFormInput = z.input<typeof projectSchema>;
export type ProjectFormOutput = z.output<typeof projectSchema>;

// ---------- Profil (PRD F1) ----------
export const profileSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Nama minimal 2 karakter.")
      .max(120, "Nama maksimal 120 karakter."),
    profession: optionalText(80, "Profesi maksimal 80 karakter."),
    whatsapp: z
      .union([z.string(), z.null()])
      .transform((v) => (v ?? "").trim())
      .transform((v, ctx) => {
        if (v === "") return null;
        const normalized = normalizeWhatsapp(v);
        if (!normalized) {
          ctx.addIssue({ code: "custom", message: "Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890." });
          return z.NEVER;
        }
        return normalized;
      }),
    bankName: optionalText(60, "Nama bank maksimal 60 karakter."),
    bankAccountNumber: z
      .union([z.string(), z.null()])
      .transform((v) => (v ?? "").replace(/[\s-]/g, ""))
      .pipe(z.union([z.literal(""), z.string().regex(/^\d{5,20}$/, "Nomor rekening harus 5–20 digit angka.")]))
      .transform((v) => (v === "" ? null : v)),
    bankAccountName: optionalText(120, "Nama pemilik rekening maksimal 120 karakter."),
  })
  // Data rekening dipakai klien untuk transfer manual, jadi harus lengkap atau kosong semua.
  .superRefine((v, ctx) => {
    const filled = [v.bankName, v.bankAccountNumber, v.bankAccountName].filter(Boolean).length;
    if (filled > 0 && filled < 3) {
      const message = "Lengkapi data rekening (bank, nomor, dan nama pemilik), atau kosongkan semuanya.";
      if (!v.bankName) ctx.addIssue({ code: "custom", path: ["bankName"], message });
      if (!v.bankAccountNumber) ctx.addIssue({ code: "custom", path: ["bankAccountNumber"], message });
      if (!v.bankAccountName) ctx.addIssue({ code: "custom", path: ["bankAccountName"], message });
    }
  });
export type ProfileFormInput = z.input<typeof profileSchema>;
export type ProfileFormOutput = z.output<typeof profileSchema>;

// ---------- Persetujuan kontrak oleh klien (PRD F3) ----------
export const acceptContractSchema = z.object({
  // ID & hash versi yang SEDANG DIBACA klien. Jika freelancer merevisi kontrak
  // di antara klien membuka halaman dan menekan Setuju, hash tidak cocok →
  // ditolak, sehingga klien tidak pernah menyetujui isi yang belum ia baca.
  contractId: z.uuid(),
  termsHash: z.string().regex(/^[0-9a-f]{64}$/),
  name: z
    .string()
    .trim()
    .min(2, "Ketik nama lengkap minimal 2 karakter.")
    .max(120, "Nama maksimal 120 karakter."),
  agree: z.boolean().refine((v) => v === true, "Centang pernyataan setuju terlebih dahulu."),
});
export type AcceptContractInput = z.input<typeof acceptContractSchema>;
