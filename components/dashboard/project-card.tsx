import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";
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

export function ProjectCard(p: Props) {
  return (
    <Link
      href={`/dashboard/proyek/${p.id}`}
      className="group flex items-center gap-4 rounded-2xl bg-surface p-4 shadow-soft ring-1 ring-border transition hover:ring-primary-light focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:p-5"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={p.status} />
          <span className="font-mono text-xs text-muted-foreground">{p.code}</span>
        </div>
        <p className="mt-2 truncate font-semibold text-ink">{p.title}</p>
        <p className="truncate text-sm text-muted-foreground">{p.clientName}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold text-ink tabular-nums">{formatRupiah(p.price)}</span>
          {p.deadline && (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <CalendarDays className="size-3.5" aria-hidden />
              {formatDate(p.deadline)}
            </span>
          )}
        </div>
      </div>
      <ChevronRight
        className="size-5 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary"
        aria-hidden
      />
    </Link>
  );
}
