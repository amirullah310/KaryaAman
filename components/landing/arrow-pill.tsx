import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Tombol ajakan utama di landing: pill hitam dengan panah di dalam lingkaran
 * putih. Dipakai hemat (satu per section) agar tetap jadi titik fokus.
 */
export function ArrowPill({
  href,
  children,
  tone = "dark",
  className,
}: {
  href: string;
  children: React.ReactNode;
  /** "light" untuk dipasang di atas latar gelap. */
  tone?: "dark" | "light";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-12 items-center gap-4 rounded-full pr-1.5 pl-6 text-[15px] font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        dark ? "bg-ink text-white hover:bg-ink/85" : "bg-surface text-ink hover:bg-white/85",
        className,
      )}
    >
      {children}
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-full transition-transform group-hover:rotate-45",
          dark ? "bg-surface text-ink" : "bg-ink text-white",
        )}
      >
        <ArrowUpRight className="size-4" aria-hidden />
      </span>
    </Link>
  );
}
