import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Logo sementara: wordmark teks saja. Simbol ikon lama dihapus karena terlalu
 * generik; logo final akan dibuat terpisah lalu dipasang di sini.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("text-lg font-semibold tracking-[-0.03em] text-ink", className)}
    >
      KaryaAman
    </Link>
  );
}
