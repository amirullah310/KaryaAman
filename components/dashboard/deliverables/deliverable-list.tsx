import { Download, ExternalLink, FileText, ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatBytes, formatDateTime } from "@/lib/format";
import type { Tables } from "@/lib/supabase/database.types";

export type DeliverableRow = Pick<
  Tables<"deliverables">,
  "id" | "version" | "original_filename" | "mime_type" | "size_bytes" | "status" | "client_decision" | "created_at"
>;

// Label status teknis unggahan, dalam bahasa pengguna.
const STATUS_LABEL: Record<string, string> = {
  uploading: "Belum selesai diunggah",
  processing: "Sedang diproses",
  failed: "Ditolak",
};

/**
 * Daftar versi karya (terbaru di atas). Preview dan unduhan memakai route
 * freelancer (/api/deliverables/[id]/preview|download) yang memeriksa sesi
 * dan kepemilikan, lalu mengarahkan ke signed URL berumur pendek.
 */
export function DeliverableList({ items }: { items: DeliverableRow[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item, index) => {
        const ready = item.status === "ready";
        const isPdf = item.mime_type === "application/pdf";
        const previewHref = `/api/deliverables/${item.id}/preview`;

        return (
          <li
            key={item.id}
            className="grid gap-4 rounded-xl bg-surface p-4 ring-1 ring-border sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-center"
          >
            {/* Thumbnail: gambar preview ber-watermark, atau ikon untuk PDF. */}
            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md bg-muted">
              {ready && !isPdf ? (
                // <img> biasa: sumbernya redirect ke signed URL yang berubah
                // tiap kali, jadi optimasi next/image tidak berguna di sini.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewHref} alt={`Preview versi ${item.version}`} className="size-full object-cover" loading="lazy" />
              ) : isPdf ? (
                <FileText className="size-8 text-muted-foreground" aria-hidden />
              ) : (
                <ImageIcon className="size-8 text-muted-foreground" aria-hidden />
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-ink">Versi {item.version}</span>
                {index === 0 && ready && (
                  <Badge variant="status" tone="solid">
                    Terbaru
                  </Badge>
                )}
                {!ready && (
                  <Badge variant="status" tone={item.status === "failed" ? "danger" : "neutral"}>
                    {STATUS_LABEL[item.status] ?? item.status}
                  </Badge>
                )}
                {item.client_decision === "approved" && (
                  <Badge variant="status" tone="outline">
                    Disetujui klien
                  </Badge>
                )}
                {item.client_decision === "revision_requested" && (
                  <Badge variant="status" tone="highlight">
                    Revisi diminta
                  </Badge>
                )}
              </div>
              <p className="truncate text-sm text-ink">{item.original_filename}</p>
              <p className="text-xs text-muted-foreground">
                {formatBytes(item.size_bytes)}, diunggah {formatDateTime(item.created_at)} WIB
              </p>
            </div>

            {ready && (
              <div className="flex flex-wrap gap-2 sm:flex-col">
                <Button asChild variant="outline" size="sm">
                  <a href={previewHref} target="_blank" rel="noopener noreferrer">
                    <ExternalLink data-icon="inline-start" aria-hidden />
                    Lihat preview
                  </a>
                </Button>
                <Button asChild variant="ghost" size="sm">
                  <a href={`/api/deliverables/${item.id}/download`}>
                    <Download data-icon="inline-start" aria-hidden />
                    Unduh asli
                  </a>
                </Button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
