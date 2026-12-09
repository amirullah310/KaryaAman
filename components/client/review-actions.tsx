"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Ban, Check, Loader2, MessageSquareText, TriangleAlert } from "lucide-react";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatRupiah } from "@/lib/format";
import { revisionRequestSchema, type NextRevision } from "@/lib/revisions";

type Props = {
  token: string;
  deliverableId: string;
  version: number;
  /** Gambaran revisi berikutnya, dihitung di server. Hanya untuk tampilan. */
  next: NextRevision;
};

type RevisionForm = z.input<typeof revisionRequestSchema>;
type RevisionValues = z.output<typeof revisionRequestSchema>;

const NOTES_MAX = 2000;

/**
 * Dua keputusan klien atas versi terbaru: Setujui Hasil atau Minta Revisi.
 * Semua aturan (batas, biaya, versi terbaru) diperiksa ulang oleh server;
 * komponen ini hanya menyiapkan permintaan dan menampilkan pesannya.
 */
export function ReviewActions({ token, deliverableId, version, next }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [mode, setMode] = useState<"choose" | "revision">("choose");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const form = useForm<RevisionForm, unknown, RevisionValues>({
    resolver: zodResolver(revisionRequestSchema),
    defaultValues: { notes: "", acceptExtraFee: false },
  });
  const { errors } = form.formState;
  const notesLength = useWatch({ control: form.control, name: "notes" })?.length ?? 0;

  /** Kirim ke endpoint klien; mengembalikan true jika berhasil. */
  async function send(path: "revision" | "approve", body?: RevisionValues): Promise<boolean> {
    try {
      const res = await fetch(`/api/client/${token}/deliverables/${deliverableId}/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body ?? {}),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(json.error ?? "Permintaan gagal. Coba lagi.");
        // 409 = data di layar sudah usang (versi baru, sudah diputuskan, dll.).
        if (res.status === 409 || res.status === 403) router.refresh();
        return false;
      }
      return true;
    } catch {
      toast.error("Koneksi bermasalah. Periksa internet lalu coba lagi.");
      return false;
    }
  }

  function onRevision(values: RevisionValues) {
    // Revisi berbayar wajib dicentang; server juga menolak tanpa centang.
    if (next.kind === "extra" && !values.acceptExtraFee) {
      form.setError("acceptExtraFee", { message: "Centang persetujuan biaya revisi tambahan." });
      return;
    }
    startTransition(async () => {
      if (await send("revision", values)) {
        toast.success("Permintaan revisi terkirim ke freelancer.");
        router.refresh();
      }
    });
  }

  function onApprove() {
    startTransition(async () => {
      if (await send("approve")) {
        setConfirmOpen(false);
        toast.success("Terima kasih! Hasil karya disetujui.");
        router.refresh();
      }
    });
  }

  if (mode === "revision" && next.kind !== "blocked") {
    return (
      <form onSubmit={form.handleSubmit(onRevision)} noValidate>
        <FieldGroup>
          <Field data-invalid={!!errors.notes}>
            <FieldLabel htmlFor="revision-notes">Apa yang perlu diubah di versi {version}?</FieldLabel>
            <Textarea
              id="revision-notes"
              rows={5}
              maxLength={NOTES_MAX}
              placeholder="Contoh: warna cokelat dibuat lebih gelap, tulisan 'Senja' diperbesar."
              aria-invalid={!!errors.notes}
              className="bg-surface"
              {...form.register("notes")}
            />
            <FieldDescription className="text-ink/70">
              Tulis sejelas mungkin dalam satu permintaan. {notesLength}/{NOTES_MAX}
            </FieldDescription>
            <FieldError errors={[errors.notes]} />
          </Field>

          {next.kind === "extra" && (
            <div className="flex flex-col gap-3 rounded-lg bg-surface p-4 ring-1 ring-ink">
              <p className="flex items-start gap-2 font-semibold">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                Revisi ke-{next.round} di luar kontrak: biaya tambahan {formatRupiah(next.fee)}
              </p>
              <Field orientation="horizontal" data-invalid={!!errors.acceptExtraFee}>
                <Controller
                  control={form.control}
                  name="acceptExtraFee"
                  render={({ field }) => (
                    <Checkbox
                      id="revision-fee"
                      checked={field.value ?? false}
                      onCheckedChange={(v) => field.onChange(v === true)}
                      aria-invalid={!!errors.acceptExtraFee}
                    />
                  )}
                />
                <FieldLabel htmlFor="revision-fee" className="font-normal leading-snug">
                  Saya setuju biaya {formatRupiah(next.fee)} ditambahkan ke tagihan.
                </FieldLabel>
              </Field>
              <FieldError errors={[errors.acceptExtraFee]} />
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="lg" disabled={pending}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : <MessageSquareText aria-hidden />}
              Kirim permintaan revisi
            </Button>
            <Button type="button" size="lg" variant="ghost" disabled={pending} onClick={() => setMode("choose")}>
              Batal
            </Button>
          </div>
        </FieldGroup>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button size="lg" onClick={() => setConfirmOpen(true)} disabled={pending}>
          <Check aria-hidden />
          Setujui hasil
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="bg-transparent"
          disabled={pending || next.kind === "blocked"}
          onClick={() => setMode("revision")}
        >
          <MessageSquareText aria-hidden />
          Minta revisi
        </Button>
      </div>

      {next.kind === "blocked" && (
        <p className="flex items-center gap-2 text-sm">
          <Ban className="size-4 shrink-0" aria-hidden />
          Batas revisi sesuai kontrak sudah habis.
        </p>
      )}
      {next.kind === "extra" && (
        <p className="text-sm">Revisi gratis sudah habis. Revisi berikutnya dikenai {formatRupiah(next.fee)}.</p>
      )}

      <Dialog open={confirmOpen} onOpenChange={(open) => !pending && setConfirmOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Setujui versi {version}?</DialogTitle>
            <DialogDescription>
              Setelah disetujui, revisi tidak bisa diminta lagi dan tagihan pembayaran diterbitkan. File asli
              terbuka setelah pembayaran lunas.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={pending}>
                Periksa lagi
              </Button>
            </DialogClose>
            <Button onClick={onApprove} disabled={pending}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Check aria-hidden />}
              Ya, setujui
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
