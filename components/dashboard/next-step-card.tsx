import Link from "next/link";
import { type LucideIcon, FileSignature, Hourglass, Images, CreditCard, PartyPopper, Ban } from "lucide-react";
import type { ProjectStatus } from "@/lib/project-status";
import { Button } from "@/components/ui/button";

type Step = { icon: LucideIcon; title: string; description: string; tab?: string; cta?: string };

// Petunjuk "apa yang harus dilakukan sekarang" untuk setiap status proyek,
// supaya freelancer tidak bingung langkah berikutnya.
const STEPS: Record<ProjectStatus, Step> = {
  draft: {
    icon: FileSignature,
    title: "Susun kontrak dan kirim ke klien",
    description: "Kontrak memuat ruang lingkup, harga, batas revisi, dan syarat file asli. Klien menyetujuinya lewat link rahasia.",
    tab: "kontrak",
    cta: "Buka kontrak",
  },
  awaiting_agreement: {
    icon: Hourglass,
    title: "Menunggu klien menyetujui kontrak",
    description: "Kamu masih bisa mengubah kontrak selama klien belum menyetujui. Pantau di tab Kontrak apakah klien sudah membuka link.",
    tab: "kontrak",
    cta: "Lihat kontrak",
  },
  active: {
    icon: Images,
    title: "Unggah karya untuk ditinjau klien",
    description: "Klien hanya melihat preview ber-watermark. File asli tetap terkunci sampai lunas.",
    tab: "file",
    cta: "Buka File & Revisi",
  },
  awaiting_payment: {
    icon: CreditCard,
    title: "Menunggu pembayaran klien",
    description: "Klien sudah menyetujui hasil. File asli terbuka otomatis setelah pembayaran lunas.",
    tab: "pembayaran",
    cta: "Lihat pembayaran",
  },
  paid: {
    icon: PartyPopper,
    title: "Pembayaran lunas",
    description: "Klien sekarang bisa mengunduh file asli. Tandai proyek selesai setelah semuanya beres.",
  },
  completed: {
    icon: PartyPopper,
    title: "Proyek selesai",
    description: "Seluruh riwayat proyek tersimpan di tab Aktivitas.",
  },
  cancelled: {
    icon: Ban,
    title: "Proyek dibatalkan",
    description: "Proyek ini tidak lagi berjalan.",
  },
};

export function NextStepCard({ projectId, status }: { projectId: string; status: ProjectStatus }) {
  const step = STEPS[status];
  const Icon = step.icon;
  return (
    <div className="flex flex-col gap-4 rounded-lg bg-ink p-5 text-white sm:flex-row sm:items-center sm:p-6">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-white/10 text-primary-light">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-white/60">Langkah berikutnya</p>
        <p className="mt-0.5 font-semibold">{step.title}</p>
        <p className="mt-1 text-sm text-white/75">{step.description}</p>
      </div>
      {step.tab && step.cta && (
        // Varian secondary: latar terang + teks tinta eksplisit, jadi tetap
        // terbaca di atas blok gelap (outline mewarisi warna teks putih induknya).
        <Button asChild variant="secondary" className="self-start sm:self-auto">
          <Link href={`/dashboard/proyek/${projectId}?tab=${step.tab}`} scroll={false}>
            {step.cta}
          </Link>
        </Button>
      )}
    </div>
  );
}
