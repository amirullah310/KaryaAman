import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

// Tautan ke section landing dan halaman publik. Disembunyikan di layar kecil
// agar header tetap satu baris di lebar 360 px.
const NAV_ITEMS = [
  { href: "/#alur", label: "Alur" },
  { href: "/#keamanan", label: "Keamanan" },
  { href: "/verifikasi", label: "Cek kontrak" },
];

export function SiteHeader() {
  // Menempel di atas saat di-scroll. Latar sama dengan hero agar menyatu.
  return (
    <header className="sticky top-0 z-50 bg-hero">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />
        <nav aria-label="Navigasi utama" className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-muted-foreground transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-5">
          <Link href="/masuk" className="text-sm font-medium text-ink hover:underline hover:underline-offset-4">
            Masuk
          </Link>
          <Button asChild size="sm" className="h-9 px-4">
            <Link href="/daftar">Daftar</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
