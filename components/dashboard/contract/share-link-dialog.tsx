"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, MessageCircle, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { normalizeWhatsapp } from "@/lib/phone";

type Props = {
  token: string | null;
  onClose: () => void;
  clientName: string;
  clientContact: string | null;
  projectTitle: string;
};

/**
 * Menampilkan link rahasia klien SATU KALI setelah dibuat.
 * Server hanya menyimpan hash token, jadi setelah dialog ditutup link ini
 * tidak bisa ditampilkan lagi; jika hilang, freelancer membuat link baru.
 */
export function ShareLinkDialog({ token, onClose, clientName, clientContact, projectTitle }: Props) {
  const [copied, setCopied] = useState(false);

  // Origin diambil dari browser agar link benar di localhost maupun production.
  // Aman: token hanya terisi setelah aksi di browser, jadi `window` tidak
  // pernah diakses saat render di server.
  const link = token ? `${window.location.origin}/p/${token}` : "";
  const message = `Halo ${clientName}, berikut link proyek “${projectTitle}”. Silakan baca dan setujui kontraknya di sini:\n${link}\n\nLink ini rahasia, mohon tidak dibagikan.`;
  // Jika kontak klien berupa nomor WA, langsung buka chat dengannya.
  const waNumber = clientContact ? normalizeWhatsapp(clientContact) : null;
  const waHref = `https://wa.me/${waNumber ?? ""}?text=${encodeURIComponent(message)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast.success("Link disalin.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin. Salin manual dari kotak di atas.");
    }
  }

  return (
    <Dialog open={!!token} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Link rahasia untuk klien</DialogTitle>
          <DialogDescription>
            Kirim link ini ke {clientName}. Siapa pun yang memegang link bisa membuka proyek ini.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-md bg-muted p-3 font-mono text-xs break-all text-ink select-all">{link}</div>

        <div className="flex items-start gap-2 rounded-md bg-warning/10 p-3 text-xs text-warning-strong">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            Link hanya ditampilkan <strong>sekali</strong>. Simpan atau kirim sekarang. Jika hilang, buat link
            baru dari tab Kontrak (link lama otomatis tidak berlaku).
          </p>
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <Button variant="outline" onClick={copy}>
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
            {copied ? "Tersalin" : "Salin link"}
          </Button>
          <Button asChild className="bg-success-strong text-white hover:bg-success-strong/90">
            <a href={waHref} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden />
              Kirim via WhatsApp
            </a>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
