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
  // Melayang di atas hero (fixed). Latarnya transparan di puncak halaman dan
  // menjadi solid setelah di-scroll; diatur kelas `header-fill` di globals.css.
  return (
    <header className="header-fill fixed inset-x-0 top-0 z-50">
      {/* Padding kiri-kanan sama dengan hero, supaya logo sejajar dengan judul. */}
      <div className="flex h-16 w-full items-center justify-between gap-4 px-5 sm:px-10 xl:px-20">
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
