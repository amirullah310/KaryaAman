import { Check, CreditCard, Download, FileSignature, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { FLOW_STEPS, getFlowStep, type ProjectStatus } from "@/lib/project-status";

const STEP_ICONS = [FileSignature, ImageIcon, CreditCard, Download];

/**
 * Stepper alur Kontrak → Hasil Karya → Pembayaran → Unduh.
 * Dipakai konsisten di dashboard freelancer dan halaman klien (PRD §9).
 */
export function FlowStepper({ status, className }: { status: ProjectStatus; className?: string }) {
  const current = getFlowStep(status);
  const cancelled = current === null;

  return (
    <ol className={cn("grid grid-cols-4 gap-2", cancelled && "opacity-50", className)}>
      {FLOW_STEPS.map((label, index) => {
        const done = !cancelled && index < current;
        const active = !cancelled && index === current;
        const Icon = done ? Check : STEP_ICONS[index];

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
                  "h-0.5 flex-1 rounded-full",
                  index === 0 ? "invisible" : done || active ? "bg-primary" : "bg-border",
                )}
              />
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full ring-2 transition-colors",
                  done && "bg-primary text-primary-foreground ring-primary",
                  active && "bg-surface text-primary ring-primary-light shadow-soft",
                  !done && !active && "bg-surface text-muted-foreground ring-border",
                )}
              >
                <Icon className="size-4" aria-hidden />
              </span>
              <span
                className={cn(
                  "h-0.5 flex-1 rounded-full",
                  index === FLOW_STEPS.length - 1 ? "invisible" : done ? "bg-primary" : "bg-border",
                )}
              />
            </div>
            <span
              className={cn(
                "text-[11px] leading-tight font-medium sm:text-xs",
                active ? "text-ink" : done ? "text-primary" : "text-muted-foreground",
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
