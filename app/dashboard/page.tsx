import type { Metadata } from "next";
import Link from "next/link";
import { FolderPlus, Plus } from "lucide-react";
import { requireFreelancer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah } from "@/lib/format";
import { ACTIVE_STATUSES } from "@/lib/project-status";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { PageHeader } from "@/components/dashboard/page-header";
import { ProjectRow } from "@/components/dashboard/project-card";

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

  // Ringkasan dibaca seperti kolom buku kas: label kecil, angka besar.
  const stats = [
    { label: "Proyek berjalan", value: String(activeCount) },
    { label: "Menunggu pembayaran", value: String(awaitingPaymentCount) },
    { label: "Total diterima", value: formatRupiah(totalReceived) },
  ];

  return (
    <>
      <PageHeader
        title="Proyek"
        description="Kontrak, revisi, dan pembayaran setiap klien di satu tempat."
        action={
          list.length > 0 ? (
            <Button asChild variant="cta" className="self-start sm:self-auto">
              <Link href="/dashboard/proyek/baru">
                <Plus data-icon="inline-start" aria-hidden />
                Proyek baru
              </Link>
            </Button>
          ) : null
        }
      />

      {/* gap-px di atas latar border = garis pemisah 1px antarkolom di semua ukuran layar */}
      <dl className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-border ring-1 ring-border sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col gap-1 bg-surface px-5 py-4 last:col-span-2 sm:last:col-span-1">
            <dt className="text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="truncate text-2xl font-bold tracking-tight text-ink tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {list.length === 0 ? (
        <Empty className="rounded-lg border border-dashed border-input bg-surface">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderPlus aria-hidden />
            </EmptyMedia>
            <EmptyTitle>Belum ada proyek</EmptyTitle>
            <EmptyDescription>
              Buat proyek pertamamu, lalu kirim kontraknya ke klien lewat link rahasia.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild variant="cta">
              <Link href="/dashboard/proyek/baru">
                <Plus data-icon="inline-start" aria-hidden />
                Buat proyek pertama
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <section aria-labelledby="daftar-proyek" className="rounded-lg bg-surface ring-1 ring-border">
          <h2 id="daftar-proyek" className="sr-only">
            Daftar proyek
          </h2>
          <ul className="divide-y divide-dashed divide-input">
            {list.map((p) => (
              <li key={p.id}>
                <ProjectRow
                  id={p.id}
                  code={p.code}
                  title={p.title}
                  clientName={p.client_name}
                  price={p.price}
                  deadline={p.deadline}
                  status={p.status}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
