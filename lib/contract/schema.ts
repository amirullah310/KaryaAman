import { z } from "zod";
import { SERVICE_PRESET_IDS } from "./presets";

/**
 * ContractTermsSchema = bentuk SNAPSHOT syarat kontrak yang disimpan di
 * `contracts.terms` (jsonb) dan di-hash. Snapshot berarti isinya dibekukan saat
 * dikirim: perubahan profil/proyek setelahnya tidak mengubah kontrak lama.
 *
 * Nama kunci memakai snake_case karena fungsi SQL `send_contract` membaca
 * beberapa nilai langsung dari JSON ini (mis. terms->'fee'->>'price').
 */
export const CONTRACT_SCHEMA_VERSION = 1;

export const ContractTermsSchema = z.object({
  schema_version: z.literal(CONTRACT_SCHEMA_VERSION),
  freelancer: z.object({
    name: z.string().min(2).max(120),
    profession: z.string().max(80).nullable(),
    contact: z.string().min(3).max(160),
  }),
  client: z.object({
    name: z.string().min(2).max(120),
    contact: z.string().max(120).nullable(),
  }),
  project: z.object({
    code: z.string().regex(/^KA-[A-Z0-9]{5}$/),
    service_type: z.enum(SERVICE_PRESET_IDS),
    title: z.string().min(3).max(120),
    scope: z.string().min(20).max(3000),
    deliverables: z.array(z.string().min(2).max(200)).min(1).max(15),
    file_formats: z.string().min(2).max(200),
  }),
  fee: z.object({
    price: z.number().int().min(1000).max(1_000_000_000),
    currency: z.literal("IDR"),
    payment_due_days: z.number().int().min(1).max(30),
  }),
  revisions: z.object({
    max_revisions: z.number().int().min(0).max(10),
    extra_revision_fee: z.number().int().min(0).max(1_000_000_000),
  }),
  timeline: z.object({
    start_date: z.iso.date(),
    deadline: z.iso.date().nullable(),
  }),
  ip: z.object({
    transfer_on_full_payment: z.literal(true),
    portfolio_allowed: z.boolean(),
  }),
  cancellation_fee_percent: z.number().int().min(0).max(100),
  dispute: z.literal("musyawarah"),
  notes: z.string().max(1000).nullable(),
});
export type ContractTerms = z.infer<typeof ContractTermsSchema>;

// ---------- Form kontrak (sisi freelancer) ----------

function integerFromText(min: number, max: number, required: string, rangeMsg: string) {
  return z
    .union([z.string(), z.number()])
    .transform((v) => String(v).replace(/\D/g, ""))
    .pipe(z.string().min(1, required))
    .transform(Number)
    .pipe(z.number().int().min(min, rangeMsg).max(max, rangeMsg));
}

const optionalTrimmed = (max: number, msg: string) =>
  z
    .union([z.string(), z.null()])
    .transform((v) => (v ?? "").trim())
    .pipe(z.string().max(max, msg))
    .transform((v) => (v === "" ? null : v));

export const contractFormSchema = z
  .object({
    serviceType: z.enum(SERVICE_PRESET_IDS, "Pilih jenis jasa."),
    title: z.string().trim().min(3, "Judul minimal 3 karakter.").max(120, "Judul maksimal 120 karakter."),
    clientName: z
      .string()
      .trim()
      .min(2, "Nama klien minimal 2 karakter.")
      .max(120, "Nama klien maksimal 120 karakter."),
    clientContact: optionalTrimmed(120, "Kontak maksimal 120 karakter."),
    scope: z
      .string()
      .trim()
      .min(20, "Jelaskan ruang lingkup minimal 20 karakter.")
      .max(3000, "Ruang lingkup maksimal 3000 karakter."),
    // useFieldArray react-hook-form butuh array objek, bukan array string.
    deliverables: z
      .array(
        z.object({
          value: z.string().trim().min(2, "Minimal 2 karakter.").max(200, "Maksimal 200 karakter."),
        }),
      )
      .min(1, "Tambahkan minimal 1 hasil yang diserahkan.")
      .max(15, "Maksimal 15 butir."),
    fileFormats: z.string().trim().min(2, "Isi format file.").max(200, "Maksimal 200 karakter."),
    startDate: z.iso.date("Tanggal mulai tidak valid."),
    deadline: z
      .union([z.string(), z.null()])
      .transform((v) => (v ?? "").trim())
      .pipe(z.union([z.literal(""), z.iso.date("Tanggal tidak valid.")]))
      .transform((v) => (v === "" ? null : v)),
    price: integerFromText(1000, 1_000_000_000, "Harga wajib diisi.", "Harga minimal Rp1.000."),
    maxRevisions: integerFromText(0, 10, "Batas revisi wajib diisi.", "Batas revisi 0–10 kali."),
    extraRevisionFee: integerFromText(0, 1_000_000_000, "Isi 0 jika tidak dibuka.", "Biaya tidak valid."),
    paymentDueDays: integerFromText(1, 30, "Wajib diisi.", "Tenggat bayar 1–30 hari."),
    cancellationFeePercent: integerFromText(0, 100, "Wajib diisi.", "Persentase 0–100."),
    portfolioAllowed: z.boolean(),
    notes: optionalTrimmed(1000, "Catatan maksimal 1000 karakter."),
  })
  .refine((v) => !v.deadline || v.deadline >= v.startDate, {
    path: ["deadline"],
    message: "Tenggat tidak boleh sebelum tanggal mulai.",
  });
export type ContractFormInput = z.input<typeof contractFormSchema>;
export type ContractFormOutput = z.output<typeof contractFormSchema>;

/**
 * Menyusun snapshot syarat kontrak dari isian form + data profil freelancer.
 * Fungsi murni: input yang sama selalu menghasilkan objek yang sama (penting
 * agar hash bisa dihitung ulang dan dicocokkan).
 */
export function buildContractTerms(input: {
  form: ContractFormOutput;
  projectCode: string;
  freelancer: { name: string; profession: string | null; contact: string };
}): ContractTerms {
  const { form } = input;
  return {
    schema_version: CONTRACT_SCHEMA_VERSION,
    freelancer: {
      name: input.freelancer.name,
      profession: input.freelancer.profession,
      contact: input.freelancer.contact,
    },
    client: { name: form.clientName, contact: form.clientContact },
    project: {
      code: input.projectCode,
      service_type: form.serviceType,
      title: form.title,
      scope: form.scope,
      deliverables: form.deliverables.map((d) => d.value),
      file_formats: form.fileFormats,
    },
    fee: { price: form.price, currency: "IDR", payment_due_days: form.paymentDueDays },
    revisions: { max_revisions: form.maxRevisions, extra_revision_fee: form.extraRevisionFee },
    timeline: { start_date: form.startDate, deadline: form.deadline },
    ip: { transfer_on_full_payment: true, portfolio_allowed: form.portfolioAllowed },
    cancellation_fee_percent: form.cancellationFeePercent,
    dispute: "musyawarah",
    notes: form.notes,
  };
}

/** Kebalikan buildContractTerms: mengisi form dari kontrak yang sudah ada (untuk revisi). */
export function termsToFormInput(terms: ContractTerms): ContractFormInput {
  return {
    serviceType: terms.project.service_type,
    title: terms.project.title,
    clientName: terms.client.name,
    clientContact: terms.client.contact ?? "",
    scope: terms.project.scope,
    deliverables: terms.project.deliverables.map((value) => ({ value })),
    fileFormats: terms.project.file_formats,
    startDate: terms.timeline.start_date,
    deadline: terms.timeline.deadline ?? "",
    price: String(terms.fee.price),
    maxRevisions: String(terms.revisions.max_revisions),
    extraRevisionFee: String(terms.revisions.extra_revision_fee),
    paymentDueDays: String(terms.fee.payment_due_days),
    cancellationFeePercent: String(terms.cancellation_fee_percent),
    portfolioAllowed: terms.ip.portfolio_allowed,
    notes: terms.notes ?? "",
  };
}
