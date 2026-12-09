import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { FLOW_STEPS, getFlowStep, type ProjectStatus } from "@/lib/project-status";

/**
 * Stepper alur Kontrak → Hasil Karya → Pembayaran → Unduh.
 * Dipakai konsisten di dashboard freelancer dan halaman klien (PRD §9).
 *
 * Gaya formulir: kotak bernomor, dicentang teal saat selesai, berbingkai
 * tinta saat sedang berjalan, dan putus-putus untuk langkah yang belum tiba.
 */
export function FlowStepper({ status, className }: { status: ProjectStatus; className?: string }) {
  const current = getFlowStep(status);
  const cancelled = current === null;

  return (
    <ol className={cn("grid grid-cols-4", cancelled && "opacity-50", className)}>
      {FLOW_STEPS.map((label, index) => {
        const done = !cancelled && index < current;
        const active = !cancelled && index === current;

        return (
          <li
            key={label}
            className="flex flex-col items-center gap-2 text-center"
            aria-current={active ? "step" : undefined}
          >
            <div className="flex w-full items-center">
              {/* Garis penghubung kiri (disembunyikan untuk langkah pertama) */}
              <span
                className={cn(
                  "h-0 flex-1 border-t-2",
                  index === 0 && "invisible",
                  done || active ? "border-primary" : "border-dashed border-input",
                )}
              />
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-[4px] text-sm font-bold tabular-nums",
                  done && "bg-primary text-primary-foreground",
                  active && "border-2 border-ink bg-surface text-ink",
                  !done && !active && "border-2 border-dashed border-input bg-surface text-muted-foreground",
                )}
              >
                {done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : index + 1}
              </span>
              <span
                className={cn(
                  "h-0 flex-1 border-t-2",
                  index === FLOW_STEPS.length - 1 && "invisible",
                  done ? "border-primary" : "border-dashed border-input",
                )}
              />
            </div>
            <span
              className={cn(
                "text-[11px] leading-tight sm:text-xs",
                active ? "font-semibold text-ink" : done ? "font-medium text-primary" : "text-muted-foreground",
              )}
            >
              {label}
              <span className="sr-only">{done ? " (selesai)" : active ? " (sekarang)" : ""}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
