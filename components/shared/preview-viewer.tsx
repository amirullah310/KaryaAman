import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  /** Endpoint yang mengarahkan ke signed URL preview (bukan URL bucket langsung). */
  src: string;
  mimeType: string;
  version: number;
};

/**
 * Menampilkan preview ber-watermark: gambar sebagai <img>, PDF di <iframe>.
 * Yang dimuat SELALU file preview dari bucket `previews`, yang watermark-nya
 * sudah dibakar di server. Tidak ada lapisan CSS yang "menutupi" file asli.
 */
export function PreviewViewer({ src, mimeType, version }: Props) {
  const isPdf = mimeType === "application/pdf";

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-hidden rounded-lg bg-muted ring-1 ring-border">
        {isPdf ? (
          <iframe src={src} title={`Preview versi ${version}`} className="h-[70svh] w-full bg-white" />
        ) : (
          // <img> biasa: sumbernya redirect ke signed URL yang berubah tiap
          // kali, jadi optimasi next/image tidak berguna di sini.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={`Preview versi ${version}`} className="mx-auto max-h-[75svh] w-auto" />
        )}
      </div>
      <div className="flex justify-end">
        <Button asChild variant="ghost" size="sm">
          <a href={src} target="_blank" rel="noopener noreferrer">
            <ExternalLink data-icon="inline-start" aria-hidden />
            Buka di tab baru
          </a>
        </Button>
      </div>
    </div>
  );
}
