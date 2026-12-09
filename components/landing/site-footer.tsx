import Link from "next/link";
import { Logo } from "@/components/shared/logo";

const COLUMNS = [
  {
    title: "Produk",
    links: [
      { href: "#cara-kerja", label: "Cara kerja" },
      { href: "#fitur", label: "Fitur" },
      { href: "#keamanan", label: "Keamanan" },
    ],
  },
  {
    title: "Akun",
    links: [
      { href: "/daftar", label: "Daftar gratis" },
      { href: "/masuk", label: "Masuk" },
      { href: "/verifikasi", label: "Cek keaslian kontrak" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 pt-14 pb-8 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div className="flex flex-col gap-3">
            <Logo />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Workspace perlindungan kerja untuk freelancer kreatif yang mendapat klien dari DM
            Instagram, WhatsApp, atau kenalan. Mendukung SDG 8: pekerjaan layak dan
              pertumbuhan ekonomi.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title} className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold text-ink">{column.title}</h2>
              <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                {column.links.map((link) => (
                  <li key={link.href}>
                    {/* Tautan jangkar (#...) cukup <a>; rute aplikasi memakai <Link>. */}
                    {link.href.startsWith("#") ? (
                      <a href={link.href} className="hover:text-ink">
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className="hover:text-ink">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© 2026 KaryaAman. Dibuat untuk Techcomfest 2027.</p>
          <p>Pembayaran berjalan di mode sandbox.</p>
        </div>
      </div>
    </footer>
  );
}
