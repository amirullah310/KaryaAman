"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderPlus, LayoutGrid, UserRound, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Proyek",
    icon: LayoutGrid,
    // Aktif di daftar proyek dan halaman detail proyek, tapi bukan di "Proyek baru".
    isActive: (p) =>
      p === "/dashboard" || (p.startsWith("/dashboard/proyek/") && p !== "/dashboard/proyek/baru"),
  },
  {
    href: "/dashboard/proyek/baru",
    label: "Proyek baru",
    icon: FolderPlus,
    isActive: (p) => p === "/dashboard/proyek/baru",
  },
  {
    href: "/dashboard/profil",
    label: "Profil",
    icon: UserRound,
    isActive: (p) => p.startsWith("/dashboard/profil"),
  },
];

/** Navigasi samping untuk layar lebar (md ke atas). */
export function SidebarNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon, isActive }) => {
        const active = isActive(pathname);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              // Item aktif ditandai garis tinta di kiri, seperti penanda halaman buku.
              "flex items-center gap-3 rounded-md border-l-2 px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "border-ink bg-accent text-ink"
                : "border-transparent text-muted-foreground hover:bg-accent/60 hover:text-ink",
            )}
          >
            <Icon className="size-[18px]" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Navigasi bawah untuk ponsel: ikon besar yang mudah dijangkau jempol. */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {NAV_ITEMS.map(({ href, label, icon: Icon, isActive }) => {
        const active = isActive(pathname);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium",
              active ? "text-ink" : "text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                active && "bg-accent",
              )}
            >
              <Icon className="size-5" aria-hidden />
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
