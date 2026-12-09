import { Stamp } from "@/components/shared/stamp";

// Baris isian kuitansi. Data contoh mengikuti persona demo di PRD (Amirullah & Kedai Kopi Senja).
const ROWS = [
  { label: "Sudah terima dari", value: "Kedai Kopi Senja" },
  { label: "Uang sejumlah", value: "Satu juta lima ratus ribu rupiah" },
  { label: "Untuk pembayaran", value: "Desain logo & panduan warna, 2 kali revisi" },
];

/**
 * Kuitansi contoh di hero: dokumen yang paling dikenal freelancer dan klien
 * di Indonesia, sekaligus bukti bahwa kerja sudah dibayar. Cap LUNAS dicapkan
 * sekali saat halaman dibuka; itulah janji utama KaryaAman.
 */
export function Receipt() {
  return (
    <figure className="relative mx-auto w-full max-w-lg">
      <div className="edge-perforated bg-surface sm:rotate-[1.5deg] px-6 pt-9 pb-10 shadow-paper sm:px-8">
        <div className="flex items-baseline justify-between gap-4 border-b-2 border-ink pb-3">
          <p className="text-2xl font-extrabold tracking-[0.2em] text-ink">KUITANSI</p>
          <p className="text-sm text-muted-foreground tabular-nums">No. KA-7XK2P</p>
        </div>

        <dl className="flex flex-col">
          {ROWS.map((row) => (
            <div key={row.label} className="grid gap-0.5 border-b border-dashed border-input py-3 sm:grid-cols-[8.5rem_1fr] sm:gap-3">
              <dt className="text-xs text-muted-foreground sm:pt-0.5">{row.label}</dt>
              <dd className="text-[15px] font-medium text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex items-end justify-between gap-4">
          {/* Kotak nominal berarsir, seperti kuitansi cetak */}
          <p className="border-2 border-ink bg-[repeating-linear-gradient(135deg,transparent_0_5px,var(--border)_5px_6px)] px-3 py-2 text-xl font-bold text-ink tabular-nums">
            Rp1.500.000
          </p>
          <div className="flex flex-col items-center gap-1 text-center">
            <p className="text-xs text-muted-foreground">Jakarta, 14 Desember 2026</p>
            <p className="mt-6 w-32 border-t border-ink pt-1 text-xs font-medium text-ink">Amirullah</p>
          </div>
        </div>
      </div>

      {/* Dibubuhkan di area tanda tangan, seperti cap pada kuitansi asli */}
      <Stamp
        animate
        size="lg"
        rotate={-10}
        caption="14 Des 2026"
        className="absolute right-1 bottom-12 origin-bottom-right max-sm:scale-[0.7] sm:right-6 sm:bottom-10"
      >
        Lunas
      </Stamp>
      <figcaption className="sr-only">
        Contoh kuitansi Rp1.500.000 dari Kedai Kopi Senja untuk desain logo, dengan cap LUNAS.
      </figcaption>
    </figure>
  );
}
