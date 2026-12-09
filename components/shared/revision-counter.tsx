import { cn } from "@/lib/utils";
import { formatRupiah } from "@/lib/format";
import { remainingFreeRevisions } from "@/lib/revisions";

type Props = {
  /** Jumlah revisi yang sudah diminta (baris revision_requests). */
  used: number;
  maxRevisions: number;
  extraRevisionFee: number;
  className?: string;
};

/**
 * "Sisa revisi: N dari M" — elemen pembeda (PRD §9), dipakai di halaman klien
 * dan dashboard freelancer. Hanya cerminan; batasnya ditegakkan di server.
 * Kotak angka kuning selama masih ada sisa, hitam saat sudah habis.
 */
export function RevisionCounter({ used, maxRevisions, extraRevisionFee, className }: Props) {
  const remaining = remainingFreeRevisions(used, maxRevisions);
  const exhausted = remaining === 0;

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-md text-2xl font-bold tabular-nums",
          exhausted ? "bg-ink text-white" : "bg-highlight text-ink",
        )}
        aria-hidden
      >
        {remaining}
      </span>
      <div className="min-w-0">
        <p className="font-semibold text-ink">
          Sisa revisi: {remaining} dari {maxRevisions}
        </p>
        <p className="text-sm text-muted-foreground">
          {!exhausted
            ? "Revisi gratis sesuai kontrak."
            : extraRevisionFee > 0
              ? `Revisi berikutnya dikenai ${formatRupiah(extraRevisionFee)} per revisi.`
              : "Batas revisi sesuai kontrak sudah habis."}
        </p>
      </div>
    </div>
  );
}
