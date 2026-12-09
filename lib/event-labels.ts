// Daftar jenis event linimasa (PRD F9) dan labelnya dalam Bahasa Indonesia.
// Dipisah dari lib/events.ts supaya bisa dipakai komponen tanpa ikut
// meng-import client service role.

export const EVENT_TYPES = [
  "project_created",
  "contract_sent",
  "contract_revised",
  "contract_viewed",
  "client_link_rotated",
  "contract_accepted",
  "deliverable_uploaded",
  "revision_requested",
  "deliverable_approved",
  "payment_proof_uploaded",
  "payment_confirmed",
  "payment_rejected",
  "payment_paid_midtrans",
  "original_downloaded",
  "project_completed",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];
export type EventActor = "freelancer" | "client" | "system";

export const EVENT_LABEL: Record<EventType, string> = {
  project_created: "Proyek dibuat",
  contract_sent: "Kontrak dikirim ke klien",
  contract_revised: "Kontrak diperbarui",
  contract_viewed: "Klien membuka kontrak",
  client_link_rotated: "Link klien diganti",
  contract_accepted: "Klien menyetujui kontrak",
  deliverable_uploaded: "Karya diunggah",
  revision_requested: "Klien meminta revisi",
  deliverable_approved: "Klien menyetujui hasil karya",
  payment_proof_uploaded: "Klien mengunggah bukti transfer",
  payment_confirmed: "Pembayaran dikonfirmasi",
  payment_rejected: "Bukti pembayaran ditolak",
  payment_paid_midtrans: "Pembayaran lunas via Midtrans",
  original_downloaded: "Klien mengunduh file asli",
  project_completed: "Proyek ditandai selesai",
};

export const ACTOR_LABEL: Record<EventActor, string> = {
  freelancer: "Freelancer",
  client: "Klien",
  system: "Sistem",
};

/** Label aman untuk tipe yang mungkin tidak dikenal (data lama/baru). */
export function eventLabel(type: string): string {
  return (EVENT_LABEL as Record<string, string>)[type] ?? type;
}
