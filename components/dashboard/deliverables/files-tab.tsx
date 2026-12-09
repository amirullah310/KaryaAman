import { Images } from "lucide-react";
import type { ProjectStatus } from "@/lib/project-status";
import { TabPlaceholder } from "@/components/dashboard/tab-placeholder";
import { UploadDropzone } from "./upload-dropzone";
import { RevisionCounter } from "@/components/shared/revision-counter";
import { DeliverableList, type DeliverableRow, type RevisionRow } from "./deliverable-list";

/**
 * Isi tab "File & Revisi" di detail proyek freelancer.
 * Area unggah hanya tampil saat proyek berjalan (`active`); ini cuma cerminan
 * UI, karena server (/api/deliverables) menolak unggahan di status lain.
 */
export function FilesTab({
  projectId,
  status,
  items,
  revisions,
  maxRevisions,
  extraRevisionFee,
}: {
  projectId: string;
  status: ProjectStatus;
  items: DeliverableRow[];
  revisions: RevisionRow[];
  maxRevisions: number;
  extraRevisionFee: number;
}) {
  const canUpload = status === "active";

  if (!canUpload && items.length === 0) {
    return (
      <TabPlaceholder
        icon={Images}
        title="Belum ada karya"
        description="Setelah klien menyetujui kontrak, unggah karyamu di sini. Klien hanya melihat preview ber-watermark."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {canUpload && (
        <div className="rounded-xl bg-surface p-4 ring-1 ring-border">
          <RevisionCounter used={revisions.length} maxRevisions={maxRevisions} extraRevisionFee={extraRevisionFee} />
        </div>
      )}
      {canUpload && <UploadDropzone projectId={projectId} />}
      {items.length > 0 ? (
        <DeliverableList items={items} revisions={revisions} />
      ) : (
        <p className="text-center text-sm text-muted-foreground">Belum ada versi yang diunggah.</p>
      )}
    </div>
  );
}
