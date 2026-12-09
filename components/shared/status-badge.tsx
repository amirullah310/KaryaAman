import { Badge } from "@/components/ui/badge";
import { PROJECT_STATUS_LABEL, type ProjectStatus } from "@/lib/project-status";

/*
 * Status proyek sebagai label kotak kecil. Kuning hanya untuk status yang
 * menunggu tindakan orang lain (persetujuan klien, pembayaran), supaya mata
 * langsung tertuju ke proyek yang "macet". Berjalan = hitam, selesai/lunas =
 * bingkai hitam, draf = abu, dibatalkan = merah.
 */
const STATUS_TONE = {
  draft: "neutral",
  awaiting_agreement: "highlight",
  active: "solid",
  awaiting_payment: "highlight",
  paid: "outline",
  completed: "outline",
  cancelled: "danger",
} as const satisfies Record<ProjectStatus, string>;

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  return (
    <Badge variant="status" tone={STATUS_TONE[status]} className={className}>
      {PROJECT_STATUS_LABEL[status]}
    </Badge>
  );
}
