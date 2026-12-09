import "server-only";
import path from "node:path";
import sharp from "sharp";
import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { escapeXml } from "@/lib/watermark-label";

/*
 * Watermark SELALU dibuat di server (invarian keamanan #3).
 * Klien hanya pernah menerima hasil file ini, bukan file asli yang ditutupi
 * CSS/canvas, sehingga "inspect element" tidak bisa membuka karya asli.
 */

/**
 * Font dibundel di repo karena serverless Vercel tidak punya font sistem:
 * tanpa fontfile, teks watermark bisa tidak muncul sama sekali di production.
 * next.config.ts menyertakan ./assets/fonts/** ke bundle route /api/**.
 */
const FONT_FILE = path.join(process.cwd(), "assets", "fonts", "PlusJakartaSans-Bold.ttf");
const FONT_FAMILY = "Plus Jakarta Sans Bold";

/** Lebar maksimal preview. Cukup untuk menilai karya, tidak cukup untuk dicetak. */
const PREVIEW_MAX_WIDTH = 1200;

/** Ukuran teks watermark mengikuti lebar gambar agar proporsional. */
function fontSizeFor(width: number): number {
  return Math.min(26, Math.max(12, Math.round(width / 50)));
}

/** Render satu baris teks transparan (RGBA) memakai font yang dibundel. */
async function renderText(label: string, color: string, alphaPercent: number, size: number) {
  // Markup Pango mirip XML: label WAJIB di-escape (lihat escapeXml).
  const markup = `<span foreground="${color}" alpha="${alphaPercent}%">${escapeXml(label)}</span>`;
  return sharp({
    text: {
      text: markup,
      font: `${FONT_FAMILY} ${size}`,
      fontfile: FONT_FILE,
      rgba: true,
      dpi: 72, // pada 72 dpi, 1 pt = 1 px sehingga `size` = tinggi teks dalam piksel
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
}

/**
 * Membuat satu "tile" watermark: teks putih dengan bayangan gelap tipis
 * (agar terbaca di latar terang maupun gelap), diberi jarak, lalu diputar -30°.
 * Tile ini kemudian diulang memenuhi seluruh gambar.
 */
async function buildTile(label: string, imageWidth: number): Promise<Buffer> {
  const size = fontSizeFor(imageWidth);
  const light = await renderText(label, "#FFFFFF", 45, size);
  const dark = await renderText(label, "#111111", 30, size);

  const offset = Math.max(1, Math.round(size / 14));
  const gapX = Math.round(size * 2);
  const gapY = Math.round(size * 1.2);

  const tile = await sharp({
    create: {
      width: light.info.width + offset + gapX,
      height: light.info.height + offset + gapY,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: dark.data, left: offset, top: offset },
      { input: light.data, left: 0, top: 0 },
    ])
    .png()
    .toBuffer();

  return sharp(tile)
    .rotate(-30, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
}

/**
 * Preview gambar ber-watermark (.webp).
 * - rotate() tanpa argumen menerapkan orientasi EXIF (foto HP tidak miring).
 * - Metadata (EXIF, GPS, dll.) otomatis dibuang karena withMetadata tidak dipanggil.
 * - Kualitas 60: cukup untuk menilai, kurang layak dipakai sebagai file final.
 */
export async function watermarkImage(input: Buffer, label: string): Promise<Buffer> {
  const resized = await sharp(input)
    .rotate()
    .resize({ width: PREVIEW_MAX_WIDTH, withoutEnlargement: true })
    // Ratakan transparansi PNG ke putih supaya watermark tetap terlihat.
    .flatten({ background: "#ffffff" })
    .toBuffer({ resolveWithObject: true });

  const { width, height } = resized.info;
  let tile = await buildTile(label, width);

  // sharp menolak komposit yang lebih besar dari gambar dasarnya. Pada gambar
  // kecil (mis. 400 px), satu tile yang sudah diputar bisa melebihi ukuran
  // gambar, jadi tile diperkecil secara proporsional agar muat.
  const tileMeta = await sharp(tile).metadata();
  if ((tileMeta.width ?? 0) > width || (tileMeta.height ?? 0) > height) {
    tile = await sharp(tile).resize({ width, height, fit: "inside" }).png().toBuffer();
  }

  return sharp(resized.data)
    .composite([{ input: tile, tile: true, blend: "over" }])
    .webp({ quality: 60 })
    .toBuffer();
}

/** Batas halaman preview PDF. Halaman sisanya hanya ada di file asli. */
const PDF_PREVIEW_PAGES = 2;

export class UnreadablePdfError extends Error {
  constructor() {
    super("PDF tidak bisa dibaca (rusak atau terkunci kata sandi).");
  }
}

/**
 * Preview PDF ber-watermark: hanya 2 halaman pertama, teks diagonal berulang.
 *
 * Keterbatasan (diakui): overlay teks di PDF masih bisa dihapus dengan editor
 * PDF. Mitigasinya, preview hanya berisi 2 halaman pertama dan file asli
 * lengkap baru bisa diunduh setelah lunas.
 */
export async function watermarkPdf(input: Buffer, label: string): Promise<Buffer> {
  let source: PDFDocument;
  try {
    // ignoreEncryption: false (default) → PDF terenkripsi melempar error.
    source = await PDFDocument.load(input);
  } catch {
    throw new UnreadablePdfError();
  }

  const preview = await PDFDocument.create();
  const pageCount = Math.min(PDF_PREVIEW_PAGES, source.getPageCount());
  const indices = Array.from({ length: pageCount }, (_, index) => index);
  const pages = await preview.copyPages(source, indices);
  const font = await preview.embedFont(StandardFonts.HelveticaBold);

  // Helvetica standar hanya mendukung WinAnsi; buang karakter di luar itu
  // (mis. emoji di nama klien) agar drawText tidak melempar error.
  const safeLabel = label.replace(/•/g, "-").replace(/[^\x20-\x7E -ÿ]/g, "");

  for (const page of pages) {
    preview.addPage(page);
    const { width, height } = page.getSize();
    const size = Math.max(10, Math.round(width / 40));
    const textWidth = font.widthOfTextAtSize(safeLabel, size);
    const stepX = textWidth + size * 4;
    const stepY = size * 6;

    // Grid diperluas melewati tepi halaman karena teks diputar -30°.
    for (let y = -height; y < height * 2; y += stepY) {
      for (let x = -width; x < width * 2; x += stepX) {
        page.drawText(safeLabel, {
          x,
          y,
          size,
          font,
          color: rgb(0.06, 0.46, 0.43),
          opacity: 0.18,
          rotate: degrees(-30),
        });
      }
    }
  }

  // Judul/penulis dokumen asli tidak ikut terbawa ke preview.
  preview.setTitle("Preview KaryaAman");
  preview.setProducer("KaryaAman");
  return Buffer.from(await preview.save());
}
