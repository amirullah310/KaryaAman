import type { Metadata } from "next";
import { requireFreelancer } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/page-header";
import { ProjectForm } from "@/components/dashboard/project-form";

export const metadata: Metadata = { title: "Proyek baru" };

export default async function NewProjectPage({ searchParams }: PageProps<"/dashboard/proyek/baru">) {
  await requireFreelancer();
  // ?harga=… dipakai tombol "Pakai harga ini" dari kalkulator tarif (Fase 7).
  const { harga } = await searchParams;
  const price = typeof harga === "string" ? harga.replace(/\D/g, "").slice(0, 12) : "";

  return (
    <>
      <PageHeader
        title="Proyek baru"
        description="Isi data dasar dulu. Detail kontrak dilengkapi di langkah berikutnya."
      />
      <div className="max-w-2xl rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-border sm:p-8">
        <ProjectForm mode="create" defaultValues={{ price }} />
      </div>
    </>
  );
}
