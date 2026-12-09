import type { Enums } from "@/lib/supabase/database.types";

export type ProjectStatus = Enums<"project_status">;

/** Label Indonesia untuk setiap status (dipakai StatusBadge). */
export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  draft: "Draf",
  awaiting_agreement: "Menunggu Persetujuan",
  active: "Berjalan",
  awaiting_payment: "Menunggu Pembayaran",
  paid: "Lunas",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

/** Empat langkah alur yang sama di dashboard freelancer dan halaman klien. */
export const FLOW_STEPS = ["Kontrak", "Hasil Karya", "Pembayaran", "Unduh"] as const;

/**
 * Memetakan status proyek ke posisi di FlowStepper.
 * - `current`: indeks langkah yang sedang berjalan (langkah sebelumnya = selesai).
 * - `current = FLOW_STEPS.length` berarti semua langkah selesai.
 * - `null` untuk proyek dibatalkan (stepper ditampilkan nonaktif).
 */
export function getFlowStep(status: ProjectStatus): number | null {
  switch (status) {
    case "draft":
    case "awaiting_agreement":
      return 0;
    case "active":
      return 1;
    case "awaiting_payment":
      return 2;
    case "paid":
      return 3;
    case "completed":
      return FLOW_STEPS.length;
    case "cancelled":
      return null;
  }
}

/** Status yang dihitung sebagai "aktif" di ringkasan dashboard. */
export const ACTIVE_STATUSES: ProjectStatus[] = ["draft", "awaiting_agreement", "active"];

/** Data proyek (judul, harga, dll.) hanya boleh diubah sebelum kontrak dikirim. */
export function isProjectEditable(status: ProjectStatus): boolean {
  return status === "draft";
}

/**
 * Status saat klien boleh melihat preview karya. Sebelum kontrak disetujui
 * belum ada karya; proyek dibatalkan tidak menampilkan apa pun lagi.
 */
export function canClientViewDeliverables(status: ProjectStatus): boolean {
  return status === "active" || status === "awaiting_payment" || status === "paid" || status === "completed";
}
