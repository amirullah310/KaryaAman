import type { Metadata } from "next";
import { FolderPlus, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";
import { requireFreelancer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/(public)/auth-actions";

export const metadata: Metadata = { title: "Dashboard" };

// Dashboard sementara (Fase 0). Layout lengkap + daftar proyek dikerjakan di Fase 1.
export default async function DashboardPage() {
  const user = await requireFreelancer();
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  const name = profile?.full_name || user.email;

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b bg-surface px-4 py-3 sm:px-8">
        <Logo />
        <form action={signOut}>
          <Button type="submit" variant="ghost" size="sm">
            <LogOut aria-hidden />
            Keluar
          </Button>
        </form>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-8">
        <h1 className="text-2xl font-bold text-ink">Halo, {name}</h1>
        <p className="mt-1 text-muted-foreground">Ini ruang kerja proyekmu.</p>

        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed bg-surface px-6 py-14 text-center">
          <FolderPlus className="size-10 text-primary" aria-hidden />
          <p className="mt-4 font-semibold text-ink">Belum ada proyek.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Buat proyek pertamamu untuk mulai mengirim kontrak ke klien.
          </p>
          {/* Diaktifkan di Fase 1 saat form proyek sudah ada. */}
          <Button className="mt-6" variant="cta" disabled>
            Buat proyek
          </Button>
        </div>
      </main>
    </div>
  );
}
