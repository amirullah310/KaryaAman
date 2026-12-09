import Link from "next/link";
import { Logo } from "@/components/shared/logo";

// Tautan jangkar ke section di landing page. Disembunyikan di layar kecil
// agar header tetap satu baris di lebar 360 px.
const NAV_ITEMS = [
  { href: "#masalah", label: "Masalah" },
  { href: "#cara-kerja", label: "Cara kerja" },
  { href: "#fitur", label: "Fitur" },
  { href: "#keamanan", label: "Keamanan" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Navigasi utama" className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-muted-foreground transition-colors hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-5">
          <Link href="/masuk" className="text-sm font-medium text-ink hover:underline hover:underline-offset-4">
            Masuk
          </Link>
          <Link
            href="/daftar"
            className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-ink/85"
          >
            Daftar
          </Link>
        </div>
      </div>
    </header>
  );
}
