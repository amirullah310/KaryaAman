import type { Metadata } from "next";
import Link from "next/link";
import { CreditCard, FileSignature, Images, Pencil } from "lucide-react";
import { requireProjectOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { isProjectEditable } from "@/lib/project-status";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/shared/status-badge";
import { FlowStepper } from "@/components/shared/flow-stepper";
import { Timeline } from "@/components/shared/timeline";
import { DeleteProjectButton } from "@/components/dashboard/delete-project-button";
import { TabPlaceholder } from "@/components/dashboard/tab-placeholder";

export const metadata: Metadata = { title: "Detail proyek" };

const TABS = [
  { value: "ringkasan", label: "Ringkasan" },
  { value: "kontrak", label: "Kontrak" },
  { value: "file", label: "File & Revisi" },
  { value: "pembayaran", label: "Pembayaran" },
  { value: "aktivitas", label: "Aktivitas" },
] as const;

export default async function ProjectDetailPage({
  params,
  searchParams,
}: PageProps<"/dashboard/proyek/[id]">) {
  const { id } = await params;
  const { tab } = await searchParams;

  // 404 jika proyek tidak ada ATAU milik freelancer lain.
  const { project } = await requireProjectOwner(id);

  const supabase = await createClient();
  const { data: events } = await supabase
    .from("project_events")
    .select("id, actor, type, created_at")
    .eq("project_id", project.id)
    .order("created_at", { ascending: false });

  const editable = isProjectEditable(project.status);
  const activeTab = TABS.some((t) => t.value === tab) ? (tab as string) : "ringkasan";

  const details: { label: string; value: string }[] = [
    { label: "Klien", value: project.client_name },
    { label: "Kontak klien", value: project.client_contact ?? "—" },
    { label: "Harga", value: formatRupiah(project.price) },
    { label: "Tenggat", value: project.deadline ? formatDate(project.deadline) : "—" },
    { label: "Batas revisi gratis", value: `${project.max_revisions} kali` },
    {
      label: "Biaya revisi tambahan",
      value: project.extra_revision_fee > 0 ? formatRupiah(project.extra_revision_fee) : "Tidak dibuka",
    },
    { label: "Dibuat", value: formatDateTime(project.created_at) },
  ];

  return (
    <>
      <div className="mb-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-muted-foreground">
            {project.code}
          </span>
          <StatusBadge status={project.status} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">{project.title}</h1>
        <div className="rounded-2xl bg-surface p-4 shadow-soft ring-1 ring-border">
          <FlowStepper status={project.status} />
        </div>
      </div>

      <Tabs defaultValue={activeTab}>
        {/* Di ponsel daftar tab bisa digeser horizontal */}
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <TabsList className="h-10 w-max">
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className="px-3">
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="ringkasan" className="mt-4">
          <div className="rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-border sm:p-6">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="text-xs font-medium text-muted-foreground">{d.label}</dt>
                  <dd className="mt-0.5 font-semibold break-words text-ink">{d.value}</dd>
                </div>
              ))}
            </dl>
            {editable && (
              <div className="mt-6 flex flex-wrap gap-2 border-t pt-5">
                <Button asChild variant="outline">
                  <Link href={`/dashboard/proyek/${project.id}/ubah`}>
                    <Pencil aria-hidden />
                    Ubah data
                  </Link>
                </Button>
                <DeleteProjectButton projectId={project.id} title={project.title} />
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="kontrak" className="mt-4">
          <TabPlaceholder
            icon={FileSignature}
            title="Kontrak belum dikirim"
            description="Lengkapi detail kontrak lalu kirim link rahasia ke klien untuk disetujui."
          />
        </TabsContent>

        <TabsContent value="file" className="mt-4">
          <TabPlaceholder
            icon={Images}
            title="Belum ada karya"
            description="Setelah klien menyetujui kontrak, unggah karyamu di sini. Klien hanya melihat preview ber-watermark."
          />
        </TabsContent>

        <TabsContent value="pembayaran" className="mt-4">
          <TabPlaceholder
            icon={CreditCard}
            title="Belum ada pembayaran"
            description="Tagihan muncul setelah klien menyetujui hasil karya."
          />
        </TabsContent>

        <TabsContent value="aktivitas" className="mt-4">
          <div className="rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-border sm:p-6">
            <Timeline events={events ?? []} />
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}
