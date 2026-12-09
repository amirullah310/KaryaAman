import { cn } from "@/lib/utils";
import { PROJECT_STATUS_LABEL, type ProjectStatus } from "@/lib/project-status";

// Warna per status memakai token desain: netral untuk draf, teal untuk berjalan,
// koral untuk yang butuh tindakan (menunggu), hijau untuk lunas/selesai.
const STATUS_STYLE: Record<ProjectStatus, string> = {
  draft: "bg-muted text-muted-foreground ring-border",
  awaiting_agreement: "bg-warning/10 text-warning-strong ring-warning/30",
  active: "bg-primary/10 text-primary ring-primary/30",
  awaiting_payment: "bg-coral/10 text-coral-strong ring-coral/40",
  paid: "bg-success/10 text-success-strong ring-success/30",
  completed: "bg-success/10 text-success-strong ring-success/30",
  cancelled: "bg-danger/10 text-danger-strong ring-danger/30",
};

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset",
        STATUS_STYLE[status],
        className,
      )}
    >
      {PROJECT_STATUS_LABEL[status]}
    </span>
  );
}
