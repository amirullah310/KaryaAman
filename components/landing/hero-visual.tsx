import { BadgeCheck, LockKeyhole, RotateCcw, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Ilustrasi hero yang digambar sendiri (SVG + CSS), bukan aset stok.
 * Di tengah: "hasil karya" berupa logo kedai kopi yang tertutup watermark,
 * meniru apa yang dilihat klien sebelum membayar. Di sekelilingnya: kartu-kartu
 * kecil yang mewakili tiap tahap alur (kontrak, revisi, pembayaran, file asli).
 *
 * Komponen ini murni dekoratif, jadi seluruh isinya disembunyikan dari pembaca
 * layar (aria-hidden) dan dijelaskan lewat satu label ringkas.
 */
export function HeroVisual() {
  return (
    <div
      role="img"
      aria-label="Contoh preview logo yang diberi watermark, dengan status kontrak disetujui, sisa revisi, tagihan, dan file asli yang masih terkunci."
      className="relative mx-auto w-full max-w-md py-6 sm:py-10"
    >
      {/* Cahaya latar lembut dengan warna token */}
      <div aria-hidden className="absolute inset-x-6 top-10 bottom-10 -z-10 rounded-full bg-primary-light/25 blur-3xl" />
      <div aria-hidden className="absolute -right-4 bottom-4 -z-10 size-40 rounded-full bg-coral/25 blur-3xl" />

      <div aria-hidden>
        <ArtworkCard />

        {/* Kartu melayang. Posisi absolut relatif ke pembungkus. */}
        <FloatingCard className="-left-2 top-2 sm:-left-14 sm:top-12" delay="0s">
          <span className="flex size-8 items-center justify-center rounded-lg bg-success/15 text-success-strong">
            <BadgeCheck className="size-4" />
          </span>
          <span className="flex flex-col">
            <span className="text-xs font-semibold text-ink">Kontrak disetujui</span>
            <span className="font-mono text-[11px] text-muted-foreground">Kode 3F9A12C0</span>
          </span>
        </FloatingCard>

        <FloatingCard className="-right-2 top-1/3 sm:-right-16" delay="1.2s">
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

        <FloatingCard className="-left-2 bottom-20 hidden sm:-left-20 sm:flex" delay="2.1s">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/12 text-primary">
            <Wallet className="size-4" />
          </span>
          <span className="flex flex-col">
            <span className="text-xs font-semibold text-ink">Tagihan pelunasan</span>
            <span className="text-[11px] text-muted-foreground">Rp1.500.000</span>
          </span>
        </FloatingCard>

        <FloatingCard className="right-4 -bottom-1 sm:-right-6 sm:bottom-6" delay="0.6s" dark>
          <LockKeyhole className="size-4 text-primary-light" />
          <span className="text-xs font-semibold">File asli terkunci sampai lunas</span>
        </FloatingCard>
      </div>
    </div>
  );
}

/** Kartu "hasil karya" berisi logo contoh + lapisan watermark diagonal. */
function ArtworkCard() {
  // Baris teks watermark. Diulang agar menutupi seluruh gambar meski diputar.
  const rows = Array.from({ length: 9 }, (_, index) => index);

  return (
    <div className="relative mx-auto w-[min(100%,20rem)] rotate-[-2deg] rounded-[1.75rem] bg-surface p-3 shadow-[0_24px_60px_-20px_rgb(11_31_42/0.35)] ring-1 ring-border">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink">
        <CoffeeLogoArt />

        {/* Lapisan watermark: di aplikasi sungguhan watermark dibakar ke file
            oleh server. Di sini hanya ilustrasi agar pengunjung paham konsepnya. */}
        <div className="pointer-events-none absolute -inset-1/2 flex rotate-[-28deg] flex-col justify-center gap-7">
          {rows.map((row) => (
            <p
              key={row}
              className="whitespace-nowrap text-[13px] font-bold tracking-[0.2em] text-white/20"
              style={{ marginLeft: row % 2 === 0 ? "0" : "-4rem" }}
            >
              PREVIEW · KARYAAMAN · PREVIEW · KARYAAMAN · PREVIEW · KARYAAMAN
            </p>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between px-1.5 pt-3 pb-1">
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-ink">Logo Kedai Kopi Senja</span>
          <span className="text-xs text-muted-foreground">Versi 2 · preview</span>
        </div>
        <span className="rounded-full bg-warning/15 px-2.5 py-1 text-[11px] font-semibold text-warning-strong">
          Revisi
        </span>
      </div>
    </div>
  );
}

/** Logo contoh "kedai kopi saat senja": matahari, cangkir, dan uap. */
function CoffeeLogoArt() {
  return (
    <svg viewBox="0 0 200 250" className="absolute inset-0 size-full">
      {/* Matahari terbenam */}
      <circle cx="100" cy="112" r="58" fill="var(--coral)" />
      <rect x="0" y="128" width="200" height="122" fill="var(--ink)" />
      {/* Garis cakrawala */}
      <rect x="34" y="126" width="132" height="3" rx="1.5" fill="var(--brand-light)" />
      {/* Uap kopi */}
      <path
        d="M86 74c-6-8 6-14 0-22M100 70c-6-8 6-14 0-22M114 74c-6-8 6-14 0-22"
        stroke="var(--surface)"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />
      {/* Cangkir */}
      <path d="M68 96h64v18a32 32 0 0 1-64 0z" fill="var(--surface)" />
      <path
        d="M132 102h7a10 10 0 0 1 0 20h-9"
        stroke="var(--surface)"
        strokeWidth="5"
        fill="none"
      />
      {/* Nama merek */}
      <text
        x="100"
        y="182"
        textAnchor="middle"
        fill="var(--surface)"
        fontSize="22"
        fontWeight="800"
        letterSpacing="6"
        fontFamily="var(--font-jakarta), sans-serif"
      >
        SENJA
      </text>
      <text
        x="100"
        y="202"
        textAnchor="middle"
        fill="var(--brand-light)"
        fontSize="8"
        fontWeight="600"
        letterSpacing="4"
        fontFamily="var(--font-jakarta), sans-serif"
      >
        KEDAI KOPI
      </text>
    </svg>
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
