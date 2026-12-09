import Image from "next/image";
import Link from "next/link";
import symbol from "@/public/aset/logo/simbol.svg";
import { cn } from "@/lib/utils";

/**
 * Logo KaryaAman: simbol "K" (kotak kuning) + wordmark.
 * Wordmark ditulis sebagai teks HTML, bukan bagian SVG, supaya memakai font
 * situs (Plus Jakarta Sans) dan bisa berganti warna di latar gelap (`inverted`).
 */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2 text-lg font-bold tracking-[-0.04em]",
        inverted ? "text-white" : "text-ink",
        className,
      )}
    >
      <Image src={symbol} alt="" className="size-7 rounded-[5px]" />
      KaryaAman
    </Link>
  );
}
