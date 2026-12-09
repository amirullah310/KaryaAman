import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-white/70">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <span className="inline-flex items-center gap-2 font-bold tracking-tight text-white">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary">
              <ShieldCheck className="size-5" aria-hidden />
            </span>
            KaryaAman
          </span>
          <p className="max-w-sm text-sm leading-relaxed">
            Workspace perlindungan kerja untuk freelancer kreatif yang mendapat klien dari
            DM Instagram, WhatsApp, atau kenalan. Mendukung SDG 8: pekerjaan layak.
          </p>
        </div>
        <FooterColumn
          title="Produk"
          links={[
            { href: "#cara-kerja", label: "Cara kerja" },
            { href: "#fitur", label: "Fitur" },
            { href: "#keamanan", label: "Keamanan" },
          ]}
        />
        <FooterColumn
          title="Akun"
          links={[
            { href: "/daftar", label: "Daftar gratis" },
            { href: "/masuk", label: "Masuk" },
            { href: "/verifikasi", label: "Cek keaslian kontrak" },
          ]}
        />
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto w-full max-w-6xl px-4 py-5 text-xs sm:px-6">
          © 2026 KaryaAman · Dibuat untuk Techcomfest 2027. Pembayaran berjalan di mode sandbox.
        </p>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-white">{title}</h2>
      <ul className="flex flex-col gap-2 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            {/* Tautan jangkar (#...) cukup <a>; rute aplikasi memakai <Link>. */}
            {link.href.startsWith("#") ? (
              <a href={link.href} className="transition-colors hover:text-white">
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="transition-colors hover:text-white">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
