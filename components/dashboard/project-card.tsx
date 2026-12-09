import Link from "next/link";
import { formatDate, formatRupiah } from "@/lib/format";
import type { ProjectStatus } from "@/lib/project-status";
import { StatusBadge } from "@/components/shared/status-badge";

type Props = {
  id: string;
  code: string;
  title: string;
  clientName: string;
  price: number;
  deadline: string | null;
  status: ProjectStatus;
};

/**
 * Satu baris di "buku proyek": kode dan judul di kiri, nominal rata kanan,
 * status sebagai cap. Seluruh baris adalah satu tautan agar mudah diklik.
 */
export function ProjectRow(p: Props) {
  return (
    <Link
      href={`/dashboard/proyek/${p.id}`}
      className="grid gap-3 px-5 py-4 transition-colors hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-8"
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-xs text-muted-foreground tabular-nums">{p.code}</p>
        <p className="truncate font-semibold text-ink">{p.title}</p>
        <p className="truncate text-sm text-muted-foreground">
          {p.clientName}
          {p.deadline ? `, tenggat ${formatDate(p.deadline)}` : ""}
        </p>
      </div>
      <p className="font-semibold text-ink tabular-nums sm:text-right">{formatRupiah(p.price)}</p>
      <div className="sm:justify-self-end">
        <StatusBadge status={p.status} />
      </div>
    </Link>
  );
}
