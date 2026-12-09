import { describe, expect, it } from "vitest";
import { buildWatermarkLabel, escapeXml, formatWatermarkDate } from "@/lib/watermark-label";

describe("escapeXml", () => {
  it("meng-escape kelima karakter khusus", () => {
    expect(escapeXml(`<a href="x">'B' & C</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&apos;B&apos; &amp; C&lt;/a&gt;",
    );
  });

  it("mengganti & lebih dulu sehingga tidak ter-escape dua kali", () => {
    expect(escapeXml("&lt;")).toBe("&amp;lt;");
  });

  it("membiarkan teks biasa apa adanya", () => {
    expect(escapeXml("Kedai Kopi Senja")).toBe("Kedai Kopi Senja");
  });
});

describe("formatWatermarkDate", () => {
  it("memakai zona WIB: 17.30 UTC sudah berganti hari di Jakarta", () => {
    expect(formatWatermarkDate(new Date("2026-12-13T17:30:00Z"))).toBe("14/12/2026");
  });
});

describe("buildWatermarkLabel", () => {
  const date = new Date("2026-12-13T03:00:00Z");

  it("menyusun PREVIEW • klien • kode • tanggal", () => {
    expect(buildWatermarkLabel("Kedai Kopi Senja", "KA-7XK2P", date)).toBe(
      "PREVIEW • Kedai Kopi Senja • KA-7XK2P • 13/12/2026",
    );
  });

  it("merapikan spasi dan baris baru di nama klien", () => {
    expect(buildWatermarkLabel("  Kopi \n  Senja ", "KA-1", date)).toBe("PREVIEW • Kopi Senja • KA-1 • 13/12/2026");
  });

  it("memotong nama klien yang terlalu panjang", () => {
    const label = buildWatermarkLabel("A".repeat(80), "KA-1", date);
    expect(label).toContain(`${"A".repeat(39)}…`);
    expect(label).not.toContain("A".repeat(41));
  });
});
