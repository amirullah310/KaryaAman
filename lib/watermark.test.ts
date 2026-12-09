import { writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { UnreadablePdfError, watermarkImage, watermarkPdf } from "@/lib/watermark";

const LABEL = "PREVIEW • Kedai Kopi <Senja> & Co • KA-7XK2P • 13/12/2026";

/** Gambar uji 2000×1500: kiri putih, kanan hitam (cek keterbacaan di dua latar). */
async function sampleImage(): Promise<Buffer> {
  const half = await sharp({
    create: { width: 1000, height: 1500, channels: 3, background: "#0b1f2a" },
  })
    .png()
    .toBuffer();
  return sharp({ create: { width: 2000, height: 1500, channels: 3, background: "#ffffff" } })
    .composite([{ input: half, left: 1000, top: 0 }])
    .png()
    .toBuffer();
}

async function samplePdf(pages: number): Promise<Buffer> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage([595, 842]);
  return Buffer.from(await doc.save());
}

describe("watermarkImage", () => {
  it("menghasilkan WebP maksimal 1200 px dengan watermark yang benar-benar tergambar", async () => {
    const input = await sampleImage();
    const output = await watermarkImage(input, LABEL);

    const meta = await sharp(output).metadata();
    expect(meta.format).toBe("webp");
    expect(meta.width).toBe(1200);
    expect(meta.height).toBe(900);

    // Area kiri seharusnya putih polos. Jika watermark tergambar, ada piksel
    // yang tidak lagi putih murni → nilai minimum kanal < 250.
    const left = await sharp(output).extract({ left: 0, top: 0, width: 600, height: 900 }).stats();
    expect(Math.min(...left.channels.map((c) => c.min))).toBeLessThan(250);
    // Area kanan hitam: watermark putih membuat nilai maksimum naik jauh.
    const right = await sharp(output).extract({ left: 600, top: 0, width: 600, height: 900 }).stats();
    expect(Math.max(...right.channels.map((c) => c.max))).toBeGreaterThan(60);

    // Opsional: simpan hasil untuk dicek mata, mis. WM_PREVIEW_DIR=/tmp pnpm test
    if (process.env.WM_PREVIEW_DIR) {
      writeFileSync(path.join(process.env.WM_PREVIEW_DIR, "watermark-preview.webp"), output);
    }
  });

  it("tidak memperbesar gambar kecil", async () => {
    const small = await sharp({ create: { width: 400, height: 300, channels: 3, background: "#ffffff" } })
      .jpeg()
      .toBuffer();
    const meta = await sharp(await watermarkImage(small, LABEL)).metadata();
    expect(meta.width).toBe(400);
  });

  it("membuang metadata EXIF dari foto", async () => {
    const withExif = await sharp({ create: { width: 800, height: 600, channels: 3, background: "#ffffff" } })
      .withExif({ IFD0: { Artist: "Rahasia", Copyright: "Lokasi" } })
      .jpeg()
      .toBuffer();
    const meta = await sharp(await watermarkImage(withExif, LABEL)).metadata();
    expect(meta.exif).toBeUndefined();
  });
});

describe("watermarkPdf", () => {
  it("hanya menyertakan 2 halaman pertama", async () => {
    const output = await watermarkPdf(await samplePdf(5), LABEL);
    const doc = await PDFDocument.load(output);
    expect(doc.getPageCount()).toBe(2);
    expect(doc.getTitle()).toBe("Preview KaryaAman");
  });

  it("tetap 1 halaman bila PDF asli hanya 1 halaman", async () => {
    const doc = await PDFDocument.load(await watermarkPdf(await samplePdf(1), LABEL));
    expect(doc.getPageCount()).toBe(1);
  });

  it("tidak gagal walau nama klien berisi emoji", async () => {
    await expect(watermarkPdf(await samplePdf(1), "PREVIEW • Kopi ☕ Senja • KA-1")).resolves.toBeInstanceOf(Buffer);
  });

  it("melempar UnreadablePdfError untuk file yang bukan PDF", async () => {
    await expect(watermarkPdf(Buffer.from("bukan pdf"), LABEL)).rejects.toBeInstanceOf(UnreadablePdfError);
  });
});
