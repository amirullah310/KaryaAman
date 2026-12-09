import type { Metadata } from "next";
import Link from "next/link";
import { FolderPlus, Hourglass, Plus, Wallet, Workflow } from "lucide-react";
import { requireFreelancer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah } from "@/lib/format";
import { ACTIVE_STATUSES } from "@/lib/project-status";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { ProjectCard } from "@/components/dashboard/project-card";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireFreelancer();
  const supabase = await createClient();

  // Kedua query lewat client sesi → RLS hanya mengembalikan data milik user ini.
  // Filter freelancer_id ditambahkan juga sebagai lapisan kedua.
  const [{ data: projects }, { data: paidPayments }] = await Promise.all([
    supabase
      .from("projects")
      .select("id, code, title, client_name, price, deadline, status")
      .eq("freelancer_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("payments").select("amount").eq("status", "paid"),
  ]);

  const list = projects ?? [];
  const activeCount = list.filter((p) => ACTIVE_STATUSES.includes(p.status)).length;
  const awaitingPaymentCount = list.filter((p) => p.status === "awaiting_payment").length;
  const totalReceived = (paidPayments ?? []).reduce((sum, p) => sum + p.amount, 0);

  const stats = [
    { label: "Proyek aktif", value: String(activeCount), icon: Workflow, tone: "text-primary bg-primary/10" },
    {
      label: "Menunggu bayar",
      value: String(awaitingPaymentCount),
      icon: Hourglass,
      tone: "text-coral-strong bg-coral/10",
    },
    {
      label: "Total diterima",
      value: formatRupiah(totalReceived),
      icon: Wallet,
      tone: "text-success-strong bg-success/10",
    },
  ];

  return (
    <>
      <PageHeader
        title="Proyek"
        description="Pantau kontrak, revisi, dan pembayaran setiap klien."
        action={
          list.length > 0 && (
            <Button asChild variant="cta" className="self-start sm:self-auto">
              <Link href="/dashboard/proyek/baru">
                <Plus aria-hidden />
                Proyek baru
              </Link>
            </Button>
          )
        }
      />

      <section aria-label="Ringkasan" className="mb-8 grid gap-3 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="flex items-center gap-4 rounded-2xl bg-surface p-4 shadow-soft ring-1 ring-border">
            <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <p className="truncate text-lg font-bold text-ink tabular-nums">{value}</p>
            </div>
          </div>
        ))}
      </section>

      {list.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-surface px-6 py-14 text-center">
          <FolderPlus className="size-10 text-primary" aria-hidden />
          <p className="mt-4 font-semibold text-ink">Belum ada proyek.</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Buat proyek pertamamu, lalu kirim kontrak ke klien lewat link rahasia.
          </p>
          <Button asChild className="mt-6" variant="cta">
            <Link href="/dashboard/proyek/baru">
              <Plus aria-hidden />
              Buat proyek pertama
            </Link>
          </Button>
        </div>
      ) : (
        <section aria-label="Daftar proyek" className="flex flex-col gap-3">
          {list.map((p) => (
            <ProjectCard
              key={p.id}
              id={p.id}
              code={p.code}
              title={p.title}
              clientName={p.client_name}
              price={p.price}
              deadline={p.deadline}
              status={p.status}
            />
          ))}
        </section>
      )}
    </>
  );
}
