import { z } from "zod";

/*
 * Aturan murni untuk file karya (deliverables): tipe yang diizinkan, batas
 * ukuran, skema input unggah, dan letak file di Storage.
 * Tanpa dependensi Next/Supabase supaya bisa diuji unit test, dan dipakai
 * bersama oleh route handler (server) dan komponen unggah (browser).
 */

/** Batas ukuran file karya: 20 MB (sama dengan CHECK di database dan bucket). */
export const MAX_DELIVERABLE_BYTES = 20 * 1024 * 1024;

/** Tipe yang diizinkan beserta ekstensi file yang disimpan di Storage. */
export const DELIVERABLE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
} as const;

export type DeliverableMime = keyof typeof DELIVERABLE_TYPES;

export const DELIVERABLE_MIMES = Object.keys(DELIVERABLE_TYPES) as DeliverableMime[];

export function isDeliverableMime(value: string): value is DeliverableMime {
  return value in DELIVERABLE_TYPES;
}

/**
 * Input POST /api/deliverables. `mime` dan `size` di sini hanya PERNYATAAN
 * dari browser: keduanya dicek ulang di server saat /process memakai isi file
 * sebenarnya (magic bytes dan ukuran buffer), karena browser bisa berbohong.
 */
export const deliverableUploadSchema = z.object({
  projectId: z.uuid({ error: "Proyek tidak valid." }),
  filename: z
    .string()
    .trim()
    .min(1, { error: "Nama file kosong." })
    .max(200, { error: "Nama file terlalu panjang (maks. 200 karakter)." }),
  mime: z.enum(DELIVERABLE_MIMES, { error: "Format file harus JPG, PNG, WEBP, atau PDF." }),
  size: z
    .number()
    .int()
    .positive({ error: "File kosong." })
    .max(MAX_DELIVERABLE_BYTES, { error: "Ukuran file maksimal 20 MB." }),
});

export type DeliverableUploadInput = z.infer<typeof deliverableUploadSchema>;

/**
 * Path file asli di bucket `originals`: {projectId}/{deliverableId}/original.{ext}.
 * Nama asli dari pengguna TIDAK dipakai di path (bisa berisi "../" atau
 * karakter aneh); nama itu hanya disimpan di kolom `original_filename`.
 */
export function originalPath(projectId: string, deliverableId: string, mime: DeliverableMime): string {
  return `${projectId}/${deliverableId}/original.${DELIVERABLE_TYPES[mime]}`;
}

/** Path preview di bucket `previews`: PDF tetap PDF, gambar selalu WEBP. */
export function previewPath(projectId: string, deliverableId: string, mime: DeliverableMime): string {
  const ext = mime === "application/pdf" ? "pdf" : "webp";
  return `${projectId}/${deliverableId}/preview.${ext}`;
}

/**
 * Keputusan pengecekan magic bytes. `detectedMime` berasal dari `file-type`
 * (membaca byte awal file), atau undefined jika tidak dikenali.
 * File diterima hanya jika tipe sebenarnya diizinkan DAN sama dengan tipe
 * yang dinyatakan saat unggah. Contoh: file .exe yang diganti nama menjadi
 * .png terdeteksi sebagai "application/x-msdownload" → ditolak.
 */
export function isDetectedTypeAccepted(declaredMime: string, detectedMime: string | undefined): boolean {
  if (!detectedMime) return false;
  return isDeliverableMime(detectedMime) && detectedMime === declaredMime;
}
