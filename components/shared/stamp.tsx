import { cn } from "@/lib/utils";

const TONE = {
  alert: "text-coral-strong",
  brand: "text-primary",
  success: "text-success-strong",
  warning: "text-warning-strong",
  ink: "text-ink",
} as const;

/**
 * Cap stempel besar (dekoratif) dengan bingkai ganda dan sedikit miring,
 * seperti cap karet di atas kertas. Untuk status kecil di tabel/daftar,
 * pakai <StatusBadge /> (Badge variant="stamp"), bukan komponen ini.
 */
export function Stamp({
  children,
  caption,
  tone = "alert",
  rotate = -8,
  animate = false,
  size = "md",
  className,
}: {
  children: React.ReactNode;
  /** Baris kecil di bawah teks cap, mis. tanggal. */
  caption?: string;
  tone?: keyof typeof TONE;
  /** Kemiringan dalam derajat. */
  rotate?: number;
  /** Mainkan animasi "dicapkan" sekali saat muncul. */
  animate?: boolean;
  /** "lg" untuk cap utama (mis. LUNAS di kuitansi hero). */
  size?: "md" | "lg";
  className?: string;
}) {
  const large = size === "lg";
  return (
    <span
      className={cn(
        "inline-flex flex-col items-center rounded-md border-current mix-blend-multiply",
        large ? "border-4 p-1" : "border-[3px] p-[3px]",
        TONE[tone],
        animate && "animate-stamp",
        className,
      )}
      // Variabel dipakai juga oleh keyframes agar kemiringan tetap saat animasi.
      style={{ ["--stamp-rotate" as string]: `${rotate}deg`, transform: `rotate(${rotate}deg)` }}
    >
      <span
        className={cn(
          "flex flex-col items-center rounded-[3px] border-current",
          large ? "border-2 px-5 py-2" : "border px-3 py-1",
        )}
      >
        <span
          className={cn(
            "leading-none font-extrabold uppercase",
            large ? "text-[2.6rem] tracking-[0.14em]" : "text-xl tracking-[0.12em]",
          )}
        >
          {children}
        </span>
        {caption ? (
          <span
            className={cn(
              "leading-none font-bold tracking-[0.1em] uppercase",
              large ? "mt-1.5 text-xs" : "mt-1 text-[10px]",
            )}
          >
            {caption}
          </span>
        ) : null}
      </span>
    </span>
  );
}
