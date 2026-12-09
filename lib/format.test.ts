import { describe, expect, it } from "vitest";
import { formatBytes, formatDate, formatRupiah } from "./format";

describe("formatRupiah", () => {
  it("memakai pemisah ribuan titik tanpa desimal", () => {
    // Intl memakai spasi tak-putus antara "Rp" dan angka; normalkan untuk perbandingan.
    expect(formatRupiah(1500000).replace(/\s/g, " ")).toBe("Rp 1.500.000");
    expect(formatRupiah(0).replace(/\s/g, " ")).toBe("Rp 0");
  });
});

describe("formatDate", () => {
  it("memakai nama bulan Indonesia", () => {
    expect(formatDate("2026-12-18")).toBe("18 Des 2026");
    expect(formatDate("2026-08-01")).toBe("1 Agt 2026");
  });
});

describe("formatDateTime", () => {
  it("selalu dalam WIB (UTC+7)", async () => {
    const { formatDateTime } = await import("./format");
    expect(formatDateTime("2026-12-11T07:30:00Z")).toBe("11 Des 2026, 14.30");
    // Lewat tengah malam UTC+7 → tanggal ikut berganti
    expect(formatDateTime("2026-12-11T18:05:00Z")).toBe("12 Des 2026, 01.05");
  });
});

describe("formatBytes", () => {
  it("menampilkan byte, KB, dan MB dengan koma desimal Indonesia", () => {
    expect(formatBytes(532)).toBe("532 B");
    expect(formatBytes(2048)).toBe("2 KB");
    expect(formatBytes(2_400_000)).toBe("2,3 MB");
    expect(formatBytes(20 * 1024 * 1024)).toBe("20 MB");
  });
});
