import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { FLOW_STEPS, getFlowStep, type ProjectStatus } from "@/lib/project-status";

/**
 * Stepper alur Kontrak → Hasil Karya → Pembayaran → Unduh.
 * Dipakai konsisten di dashboard freelancer dan halaman klien (PRD §9).
 *
 * Kotak bernomor: hitam bercentang saat selesai, kuning saat sedang berjalan
 * (satu-satunya yang disorot), dan abu untuk langkah yang belum tiba.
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
                  done || active ? "border-ink" : "border-border",
                )}
              />
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-md text-sm font-bold tabular-nums",
                  done && "bg-ink text-white",
                  active && "bg-highlight text-ink",
                  !done && !active && "bg-muted text-muted-foreground",
                )}
              >
                {done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : index + 1}
              </span>
              <span
                className={cn(
                  "h-0 flex-1 border-t-2",
                  index === FLOW_STEPS.length - 1 && "invisible",
                  done ? "border-ink" : "border-border",
                )}
              />
            </div>
            <span
              className={cn(
                "text-[11px] leading-tight sm:text-xs",
                active || done ? "font-semibold text-ink" : "text-muted-foreground",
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
