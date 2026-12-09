import type { LucideIcon } from "lucide-react";

/** Isi sementara untuk tab yang fiturnya dikerjakan di fase berikutnya. */
export function TabPlaceholder({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed bg-surface px-6 py-12 text-center">
      <Icon className="size-9 text-primary" aria-hidden />
      <p className="mt-3 font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
