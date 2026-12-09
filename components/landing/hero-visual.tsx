import Image from "next/image";
import { BadgeCheck, LockKeyhole, RotateCcw, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
// Import statis: Next mengetahui ukuran gambar saat build (tanpa layout shift)
// dan otomatis membuat versi blur kecil untuk placeholder.
import designerInStudio from "@/public/aset/ilustrasi/desainer-di-studio.webp";

/*
 * Visual hero: ilustrasi freelancer yang sedang berkarya, dikelilingi kartu
 * kecil yang mewakili tiap tahap alur KaryaAman (kontrak, revisi, tagihan,
 * file asli). Kartu-kartunya dekoratif, jadi disembunyikan dari pembaca layar;
 * gambar utamanya punya teks alt sendiri.
 */
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-xl py-6 lg:py-10">
      {/* Cahaya latar lembut dengan warna token */}
      <div aria-hidden className="absolute inset-x-10 top-4 bottom-4 -z-10 rounded-full bg-primary-light/25 blur-3xl" />
      <div aria-hidden className="absolute -right-6 bottom-0 -z-10 size-48 rounded-full bg-coral/25 blur-3xl" />

      <div className="relative overflow-hidden rounded-[2rem] bg-surface p-2.5 shadow-[0_30px_70px_-25px_rgb(11_31_42/0.45)] ring-1 ring-border">
        <Image
          src={designerInStudio}
          alt="Ilustrator perempuan menggambar burung merah di tablet, di studio penuh tanaman dengan secangkir kopi."
          placeholder="blur"
          preload
          sizes="(min-width: 1024px) 560px, 100vw"
          className="aspect-[4/3] w-full rounded-[1.5rem] object-cover"
        />
      </div>

      <div aria-hidden>
        <FloatingCard className="-top-1 left-3 sm:-left-8 sm:top-4" delay="0s">
          <span className="flex size-8 items-center justify-center rounded-lg bg-success/15 text-success-strong">
            <BadgeCheck className="size-4" />
          </span>
          <span className="flex flex-col">
            <span className="text-xs font-semibold text-ink">Kontrak disetujui</span>
            <span className="font-mono text-[11px] text-muted-foreground">Kode 3F9A12C0</span>
          </span>
        </FloatingCard>

        <FloatingCard className="top-1/3 -right-1 hidden sm:-right-10 sm:flex" delay="1.2s">
          <span className="flex size-8 items-center justify-center rounded-lg bg-coral/15 text-coral-strong">
            <RotateCcw className="size-4" />
          </span>
          <span className="flex flex-col">
            <span className="text-xs font-semibold text-ink">Sisa revisi</span>
            <span className="text-[11px] text-muted-foreground">
              <b className="text-coral-strong">1</b> dari 2
            </span>
          </span>
        </FloatingCard>

        <FloatingCard className="bottom-16 -left-12 hidden lg:flex" delay="2.1s">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/12 text-primary">
            <Wallet className="size-4" />
          </span>
          <span className="flex flex-col">
            <span className="text-xs font-semibold text-ink">Tagihan pelunasan</span>
            <span className="text-[11px] text-muted-foreground">Rp1.500.000</span>
          </span>
        </FloatingCard>

        <FloatingCard className="right-3 -bottom-1 sm:right-6 sm:bottom-3" delay="0.6s" dark>
          <LockKeyhole className="size-4 text-primary-light" />
          <span className="text-xs font-semibold">File asli terkunci sampai lunas</span>
        </FloatingCard>
      </div>
    </div>
  );
}

function FloatingCard({
  children,
  className,
  delay,
  dark = false,
}: {
  children: React.ReactNode;
  className: string;
  /** Jeda animasi agar kartu tidak bergerak serempak. */
  delay: string;
  dark?: boolean;
}) {
  const tone = dark
    ? "bg-ink text-white ring-white/10"
    : "bg-surface/95 text-ink ring-border backdrop-blur";
  return (
    <div
      className={cn(
        "animate-float absolute z-10 flex items-center gap-2.5 rounded-2xl px-3 py-2.5 shadow-[0_12px_32px_-12px_rgb(11_31_42/0.3)] ring-1",
        tone,
        className,
      )}
      style={{ animationDelay: delay }}
    >
      {children}
    </div>
  );
}
