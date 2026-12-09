"use client";

import { Input } from "@/components/ui/input";

const thousands = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

type Props = Omit<React.ComponentProps<typeof Input>, "value" | "onChange" | "type"> & {
  value: string | number;
  onChange: (digits: string) => void;
};

/**
 * Input uang Rupiah: menampilkan "1.500.000" sambil menyimpan "1500000".
 * Hanya digit yang diterima, jadi tidak ada desimal (uang selalu bilangan bulat).
 */
export function RupiahInput({ value, onChange, className, ...props }: Props) {
  const digits = String(value ?? "").replace(/\D/g, "");
  const display = digits === "" ? "" : thousands.format(Number(digits));

  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
        Rp
      </span>
      <Input
        {...props}
        type="text"
        inputMode="numeric"
        className={`pl-10 tabular-nums ${className ?? ""}`}
        value={display}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 12))}
      />
    </div>
  );
}
