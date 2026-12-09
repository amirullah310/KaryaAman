"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { DELIVERABLE_MIMES, MAX_DELIVERABLE_BYTES, isDeliverableMime } from "@/lib/deliverables";

type Phase = "idle" | "uploading" | "processing";

/**
 * Unggah karya: pilih atau seret file → minta signed upload URL →
 * unggah langsung ke Storage (dengan progres) → minta server memproses.
 *
 * Validasi tipe & ukuran di sini HANYA untuk kenyamanan (pesan cepat tanpa
 * menunggu unggahan). Keputusan sebenarnya ada di server: zod di
 * /api/deliverables dan magic bytes di /process.
 */
export function UploadDropzone({ projectId }: { projectId: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const busy = phase !== "idle";

  async function handleFile(file: File) {
    if (!isDeliverableMime(file.type)) {
      toast.error("Format file harus JPG, PNG, WEBP, atau PDF.");
      return;
    }
    if (file.size > MAX_DELIVERABLE_BYTES) {
      toast.error("Ukuran file maksimal 20 MB.");
      return;
    }

    setPhase("uploading");
    setProgress(0);
    try {
      // 1. Server mencatat versi baru dan memberi signed upload URL.
      const prepare = await fetch("/api/deliverables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, filename: file.name, mime: file.type, size: file.size }),
      });
      const prepared: { deliverableId?: string; uploadUrl?: string; error?: string } = await prepare.json();
      if (!prepare.ok || !prepared.deliverableId || !prepared.uploadUrl) {
        throw new Error(prepared.error ?? "Gagal menyiapkan unggahan.");
      }

      // 2. Browser mengunggah langsung ke Storage (bukan lewat server kita).
      await uploadWithProgress(prepared.uploadUrl, file, setProgress);

      // 3. Server memeriksa isi file dan membuat preview ber-watermark.
      setPhase("processing");
      const processed = await fetch(`/api/deliverables/${prepared.deliverableId}/process`, { method: "POST" });
      const result: { error?: string } = await processed.json();
      if (!processed.ok) throw new Error(result.error ?? "Gagal memproses karya.");

      toast.success("Karya diunggah. Preview ber-watermark sudah siap.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unggahan gagal. Coba lagi.");
      router.refresh();
    } finally {
      setPhase("idle");
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <label
      onDragOver={(event) => {
        event.preventDefault();
        if (!busy) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const file = event.dataTransfer.files[0];
        if (file && !busy) void handleFile(file);
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-input bg-surface px-6 py-10 text-center transition-colors focus-within:border-ink hover:border-ink",
        dragging && "border-ink bg-highlight/30",
        busy && "pointer-events-none",
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={DELIVERABLE_MIMES.join(",")}
        className="sr-only"
        disabled={busy}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
      <span className="flex size-12 items-center justify-center rounded-md bg-highlight text-ink">
        <Upload className="size-5" aria-hidden />
      </span>

      {phase === "idle" && (
        <>
          <span className="font-semibold text-ink">Pilih atau seret file karya ke sini</span>
          <span className="text-sm text-muted-foreground">
            JPG, PNG, WEBP, atau PDF, maksimal 20 MB. Klien hanya melihat preview ber-watermark.
          </span>
        </>
      )}

      {busy && (
        <div className="flex w-full max-w-sm flex-col gap-2" role="status" aria-live="polite">
          <span className="font-semibold text-ink">
            {phase === "uploading" ? `Mengunggah… ${progress}%` : "Memeriksa file dan membuat watermark…"}
          </span>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-ink transition-[width]"
              style={{ width: `${phase === "processing" ? 100 : progress}%` }}
            />
          </div>
        </div>
      )}
    </label>
  );
}

/**
 * Unggah file ke signed upload URL Supabase Storage dengan PUT.
 * Memakai XMLHttpRequest (bukan fetch) karena hanya XHR yang menyediakan
 * event progres unggahan untuk ditampilkan ke pengguna.
 */
function uploadWithProgress(url: string, file: File, onProgress: (percent: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error("Unggahan ke penyimpanan gagal."));
    xhr.onerror = () => reject(new Error("Koneksi terputus saat mengunggah."));
    xhr.send(file);
  });
}
