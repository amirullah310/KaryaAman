import { Check, ExternalLink, Hammer, MessageSquareText } from "lucide-react";
import type { ClientDeliverable } from "@/lib/client-access";
import type { ProjectStatus } from "@/lib/project-status";
import { describeNextRevision } from "@/lib/revisions";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { PreviewViewer } from "@/components/shared/preview-viewer";
import { RevisionCounter } from "@/components/shared/revision-counter";
import { ReviewActions } from "@/components/client/review-actions";

type Revision = { deliverable_id: string; round: number; notes: string; is_extra: boolean; created_at: string };

type Props = {
  token: string;
  status: ProjectStatus;
  freelancerName: string;
  /** Hanya versi `ready`, terbaru di depan (getClientDeliverables). */
  deliverables: ClientDeliverable[];
  revisions: Revision[];
  maxRevisions: number;
  extraRevisionFee: number;
};

/**
 * Langkah 2 halaman klien: preview versi terbaru + keputusan (PRD alur klien).
 * Semua sumber gambar lewat /api/client/[token]/deliverables/[id]/preview,
 * jadi HTML halaman ini tidak memuat path bucket apa pun.
 */
export function DeliverableStep({
  token,
  status,
  freelancerName,
  deliverables,
  revisions,
  maxRevisions,
  extraRevisionFee,
}: Props) {
  // Saat proyek berjalan, yang ditampilkan versi terbaru. Setelah disetujui,
  // yang ditampilkan versi yang disetujui (itulah yang nanti dibayar).
  const latest =
    status === "active"
      ? deliverables[0]
      : (deliverables.find((d) => d.client_decision === "approved") ?? deliverables[0]);
  const older = deliverables.filter((d) => d !== latest);
  const previewSrc = (id: string) => `/api/client/${token}/deliverables/${id}/preview`;
  const revisionOf = new Map(revisions.map((r) => [r.deliverable_id, r]));

  if (!latest) {
    if (status !== "active") return null;
    return (
      <Empty className="rounded-xl bg-surface ring-1 ring-border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Hammer aria-hidden />
          </EmptyMedia>
          <EmptyTitle>{freelancerName} sedang mengerjakan proyekmu</EmptyTitle>
          <EmptyDescription>
            Preview hasil karya akan muncul di halaman ini. Simpan link ini untuk membukanya kembali.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const isActive = status === "active";
  const latestRevision = revisionOf.get(latest.id);
  const awaitingDecision = isActive && latest.client_decision === null;

  return (
    <>
      <section className="rounded-lg bg-surface p-5 ring-1 ring-border sm:p-6">
        {isActive && <p className="text-sm font-medium text-muted-foreground">Langkah 2 dari 4</p>}
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-bold text-ink">Hasil karya versi {latest.version}</h2>
          {latest.client_decision === "approved" && (
            <Badge variant="status" tone="outline">
              Disetujui
            </Badge>
          )}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Diunggah {formatDateTime(latest.created_at)} WIB. Yang kamu lihat adalah preview ber-watermark; file asli
          terbuka setelah pembayaran lunas.
        </p>

        {isActive && (
          <RevisionCounter
            className="mt-5"
            used={revisions.length}
            maxRevisions={maxRevisions}
            extraRevisionFee={extraRevisionFee}
          />
        )}

        <div className="mt-5">
          <PreviewViewer src={previewSrc(latest.id)} mimeType={latest.mime_type} version={latest.version} />
        </div>
      </section>

      {/* Satu-satunya panel kuning: keputusan yang ditunggu dari klien. */}
      {awaitingDecision && (
        <section className="rounded-2xl bg-highlight p-5 text-ink sm:p-6">
          <h2 className="mb-1 text-lg font-bold">Bagaimana hasilnya?</h2>
          <p className="mb-4 text-sm text-ink/80">
            Setujui jika sudah sesuai, atau minta revisi dengan catatan yang jelas.
          </p>
          <ReviewActions
            token={token}
            deliverableId={latest.id}
            version={latest.version}
            next={describeNextRevision(revisions.length, { maxRevisions, extraRevisionFee })}
          />
        </section>
      )}

      {isActive && latest.client_decision === "revision_requested" && latestRevision && (
        <section className="flex gap-4 rounded-lg bg-surface p-5 ring-1 ring-border sm:p-6">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
            <MessageSquareText className="size-5 text-ink" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-ink">
              Permintaan revisi ke-{latestRevision.round} terkirim
              {latestRevision.is_extra && " (berbayar)"}
            </p>
            <p className="mt-1 text-sm whitespace-pre-line text-muted-foreground">{latestRevision.notes}</p>
            <p className="mt-3 text-sm text-ink">Menunggu versi baru dari {freelancerName}.</p>
          </div>
        </section>
      )}

      {latest.client_decision === "approved" && latest.decided_at && (
        <section className="flex items-center gap-4 rounded-lg bg-surface p-5 ring-1 ring-border sm:p-6">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-ink text-highlight">
            <Check className="size-5" strokeWidth={3} aria-hidden />
          </span>
          <p className="text-sm text-ink">
            Kamu menyetujui versi {latest.version} pada {formatDateTime(latest.decided_at)} WIB.
          </p>
        </section>
      )}

      {older.length > 0 && (
        <section className="rounded-lg bg-surface p-5 ring-1 ring-border sm:p-6">
          <h2 className="mb-3 font-bold text-ink">Versi sebelumnya</h2>
          <ul className="flex flex-col divide-y divide-border">
            {older.map((item) => {
              const revision = revisionOf.get(item.id);
              return (
                <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink">
                      Versi {item.version}
                      <span className="font-normal text-muted-foreground"> · {formatDateTime(item.created_at)} WIB</span>
                    </p>
                    {revision && (
                      <p className="mt-1 text-sm whitespace-pre-line text-muted-foreground">
                        Revisi ke-{revision.round}
                        {revision.is_extra && " (berbayar)"}: {revision.notes}
                      </p>
                    )}
                  </div>
                  <a
                    href={previewSrc(item.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-ink underline-offset-4 hover:underline"
                  >
                    <ExternalLink className="size-3.5" aria-hidden />
                    Lihat preview
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
