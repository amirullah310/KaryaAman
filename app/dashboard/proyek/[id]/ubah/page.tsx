import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireProjectOwner } from "@/lib/auth";
import { isProjectEditable } from "@/lib/project-status";
import { PageHeader } from "@/components/dashboard/page-header";
import { ProjectForm } from "@/components/dashboard/project-form";

export const metadata: Metadata = { title: "Ubah proyek" };

export default async function EditProjectPage({ params }: PageProps<"/dashboard/proyek/[id]/ubah">) {
  const { id } = await params;
  const { project } = await requireProjectOwner(id);

  // Setelah kontrak dikirim, data proyek dikunci (server action juga menolak).
  if (!isProjectEditable(project.status)) redirect(`/dashboard/proyek/${project.id}`);

  return (
    <>
      <PageHeader title="Ubah proyek" description={project.code} />
      <div className="max-w-2xl rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-border sm:p-8">
        <ProjectForm
          mode="edit"
          projectId={project.id}
          defaultValues={{
            title: project.title,
            clientName: project.client_name,
            clientContact: project.client_contact ?? "",
            price: String(project.price),
            deadline: project.deadline ?? "",
            maxRevisions: String(project.max_revisions),
            extraRevisionFee: String(project.extra_revision_fee),
          }}
        />
      </div>
    </>
  );
}
