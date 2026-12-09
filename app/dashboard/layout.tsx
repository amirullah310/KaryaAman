import { requireFreelancer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/shared/logo";
import { BottomNav, SidebarNav } from "@/components/dashboard/nav-links";
import { UserMenu } from "@/components/dashboard/user-menu";

/**
 * Kerangka semua halaman /dashboard/**.
 * Desktop: sidebar kiri. Ponsel: header ringkas + navigasi bawah.
 * Layout memanggil requireFreelancer(), tapi setiap halaman tetap memanggilnya
 * sendiri juga: layout di Next.js tidak dirender ulang saat navigasi antar
 * halaman, jadi tidak boleh jadi satu-satunya pemeriksa sesi.
 */
export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const user = await requireFreelancer();
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  const name = profile?.full_name ?? "";
  const email = user.email ?? "";

  return (
    <div className="flex min-h-dvh flex-1">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-surface px-4 py-6 md:flex">
        <Logo className="mb-8 px-2" />
        <SidebarNav />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/95 px-4 sm:px-8">
          <Logo className="md:hidden" />
          <p className="hidden text-sm text-muted-foreground md:block">
            Halo, <span className="font-semibold text-ink">{name || email}</span>
          </p>
          <UserMenu name={name} email={email} />
        </header>

        {/* pb-24 di ponsel memberi ruang untuk navigasi bawah yang fixed */}
        <main id="konten" className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-24 sm:px-8 md:pb-10">
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
