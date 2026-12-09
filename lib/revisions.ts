import { z } from "zod";

/**
 * Aturan revisi (PRD F5) sebagai fungsi murni, supaya bisa diuji tanpa database
 * dan dipakai bersama oleh server (yang memutuskan) dan UI (yang hanya
 * menampilkan). Keputusan akhir SELALU dihitung ulang di server.
 */

export type RevisionPolicy = {
  /** Jumlah revisi gratis sesuai kontrak (projects.max_revisions). */
  maxRevisions: number;
  /** Biaya per revisi di luar kontrak (projects.extra_revision_fee). 0 = tidak boleh. */
  extraRevisionFee: number;
};

/** Gambaran revisi berikutnya: dipakai UI untuk teks & tombol, dan oleh server. */
export type NextRevision =
  | { kind: "free"; round: number; remainingFree: number }
  | { kind: "extra"; round: number; fee: number }
  | { kind: "blocked"; round: number };

/**
 * Menentukan sifat revisi berikutnya dari jumlah revisi yang sudah tercatat.
 * - round ≤ maxRevisions            → gratis
 * - round > maxRevisions, fee > 0   → berbayar (is_extra)
 * - round > maxRevisions, fee = 0   → diblokir
 */
export function describeNextRevision(previousRounds: number, policy: RevisionPolicy): NextRevision {
  const round = previousRounds + 1;
  if (round <= policy.maxRevisions) {
    // Sisa termasuk revisi yang akan diminta ini.
    return { kind: "free", round, remainingFree: policy.maxRevisions - previousRounds };
  }
  if (policy.extraRevisionFee > 0) {
    return { kind: "extra", round, fee: policy.extraRevisionFee };
  }
  return { kind: "blocked", round };
}

/** Sisa revisi gratis untuk ditampilkan "Sisa revisi: N dari M". Tidak pernah negatif. */
export function remainingFreeRevisions(previousRounds: number, maxRevisions: number): number {
  return Math.max(0, maxRevisions - previousRounds);
}

export type RevisionEvaluation =
  | { allowed: true; round: number; isExtra: boolean }
  | { allowed: false; reason: "limit_reached" | "extra_fee_not_accepted" };

/**
 * Keputusan server atas permintaan revisi.
 * Revisi berbayar hanya diterima jika klien SECARA EKSPLISIT mencentang
 * persetujuan biaya (acceptExtraFee). Tanpa itu, klien bisa "tidak sengaja"
 * menambah tagihannya sendiri, jadi server menolak, bukan menganggap setuju.
 */
export function evaluateRevisionRequest(input: {
  previousRounds: number;
  policy: RevisionPolicy;
  acceptExtraFee: boolean;
}): RevisionEvaluation {
  const next = describeNextRevision(input.previousRounds, input.policy);
  switch (next.kind) {
    case "free":
      return { allowed: true, round: next.round, isExtra: false };
    case "extra":
      return input.acceptExtraFee
        ? { allowed: true, round: next.round, isExtra: true }
        : { allowed: false, reason: "extra_fee_not_accepted" };
    case "blocked":
      return { allowed: false, reason: "limit_reached" };
  }
}

/**
 * Versi yang boleh diputuskan klien: versi TERBARU yang sudah `ready`, dan
 * hanya selama belum diputuskan. Versi lama tidak bisa disetujui belakangan,
 * supaya yang dibayar klien selalu versi terakhir yang ia lihat.
 */
export function findLatestReady<T extends { version: number; status: string }>(items: readonly T[]): T | null {
  let latest: T | null = null;
  for (const item of items) {
    if (item.status === "ready" && (!latest || item.version > latest.version)) latest = item;
  }
  return latest;
}

export const revisionRequestSchema = z.object({
  notes: z
    .string()
    .trim()
    .min(1, "Tulis apa yang perlu diubah.")
    .max(2000, "Catatan revisi maksimal 2000 karakter."),
  acceptExtraFee: z.boolean().default(false),
});
export type RevisionRequestInput = z.input<typeof revisionRequestSchema>;
