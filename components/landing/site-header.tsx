import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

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
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/verifikasi"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
          >
            Cek kontrak
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href="/masuk">Masuk</Link>
          </Button>
          <Button asChild variant="cta" size="sm">
            <Link href="/daftar">Daftar gratis</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
