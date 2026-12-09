import { Badge } from "@/components/ui/badge";
import { PROJECT_STATUS_LABEL, type ProjectStatus } from "@/lib/project-status";

/*
 * Status proyek ditampilkan sebagai cap stempel, sesuai bahasa visual
 * "kuitansi & stempel". Nada tinta: abu untuk draf, kuning tua saat menunggu
 * klien, teal saat berjalan, koral saat menunggu bayar (butuh tindakan),
 * hijau saat lunas/selesai, merah saat dibatalkan.
 */
const STATUS_TONE = {
  draft: "neutral",
  awaiting_agreement: "warning",
  active: "brand",
  awaiting_payment: "alert",
  paid: "success",
  completed: "success",
  cancelled: "danger",
} as const satisfies Record<ProjectStatus, string>;

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  return (
    <Badge variant="stamp" tone={STATUS_TONE[status]} className={className}>
      {PROJECT_STATUS_LABEL[status]}
    </Badge>
  );
}
