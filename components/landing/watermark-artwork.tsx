/*
 * Contoh "hasil karya" yang tertutup watermark: logo kedai kopi yang digambar
 * sendiri dengan SVG, lalu ditimpa teks diagonal. Dipakai di landing untuk
 * menjelaskan konsep preview. Ini HANYA ilustrasi; karya asli pengguna
 * selalu di-watermark oleh server, bukan oleh CSS di browser.
 */
/** Kartu "hasil karya" berisi logo contoh + lapisan watermark diagonal. */
export function WatermarkArtwork() {
  // Baris teks watermark. Diulang agar menutupi seluruh gambar meski diputar.
  const rows = Array.from({ length: 9 }, (_, index) => index);

  return (
    <div className="relative mx-auto w-[min(100%,20rem)] rounded-[1.75rem] bg-surface p-3 shadow-[0_24px_60px_-20px_rgb(11_31_42/0.35)] ring-1 ring-border">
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
