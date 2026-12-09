/**
 * Preset isi kontrak per jenis jasa kreatif. Ini BUKAN template UI: hanya
 * contoh teks awal supaya freelancer tidak mulai dari kertas kosong.
 * Semua isian tetap bisa diubah sebelum kontrak dikirim.
 */
export type ServicePreset = {
  id: string;
  label: string;
  scope: string;
  deliverables: string[];
  fileFormats: string;
  maxRevisions: number;
};

export const SERVICE_PRESETS: ServicePreset[] = [
  {
    id: "logo",
    label: "Desain logo",
    scope:
      "Merancang logo untuk identitas merek klien, mulai dari eksplorasi konsep, pemilihan satu konsep, hingga finalisasi warna dan tipografi.",
    deliverables: [
      "Logo utama (versi warna)",
      "Logo versi hitam & putih",
      "Logo ikon / favicon",
      "Panduan singkat warna & font",
    ],
    fileFormats: "AI, SVG, PDF, PNG transparan",
    maxRevisions: 2,
  },
  {
    id: "ilustrasi",
    label: "Ilustrasi",
    scope:
      "Membuat ilustrasi digital orisinal sesuai brief klien, dari sketsa kasar, persetujuan sketsa, hingga pewarnaan final.",
    deliverables: ["Sketsa kasar untuk persetujuan", "Ilustrasi final beresolusi tinggi"],
    fileFormats: "PNG 300 dpi, PSD berlapis",
    maxRevisions: 2,
  },
  {
    id: "sosmed",
    label: "Konten media sosial",
    scope:
      "Mendesain konten visual media sosial sesuai identitas merek klien, termasuk penyesuaian ukuran untuk feed dan story.",
    deliverables: ["9 desain feed Instagram (1080×1350)", "3 desain story (1080×1920)"],
    fileFormats: "PNG, file sumber Canva/Figma",
    maxRevisions: 2,
  },
  {
    id: "video",
    label: "Penyuntingan video",
    scope:
      "Menyunting video dari materi mentah milik klien: pemotongan, transisi, teks, musik latar bebas royalti, dan koreksi warna dasar.",
    deliverables: ["1 video final berdurasi maks. 60 detik", "Versi rasio 9:16 untuk Reels/TikTok"],
    fileFormats: "MP4 1080p",
    maxRevisions: 2,
  },
  {
    id: "tulisan",
    label: "Penulisan / copywriting",
    scope:
      "Menulis naskah orisinal sesuai topik, gaya bahasa, dan target pembaca yang disepakati, termasuk satu kali penyuntingan bahasa.",
    deliverables: ["Naskah final siap terbit", "Ringkasan / caption pendukung"],
    fileFormats: "DOCX, PDF",
    maxRevisions: 2,
  },
  {
    id: "foto",
    label: "Edit foto",
    scope:
      "Menyunting foto milik klien: koreksi warna, pencahayaan, retouch ringan, dan penyesuaian ukuran untuk kebutuhan publikasi.",
    deliverables: ["Foto hasil edit beresolusi penuh", "Versi web terkompresi"],
    fileFormats: "JPG, PNG",
    maxRevisions: 1,
  },
  {
    id: "lainnya",
    label: "Lainnya",
    scope: "",
    deliverables: [""],
    fileFormats: "",
    maxRevisions: 2,
  },
];

export const SERVICE_PRESET_IDS = SERVICE_PRESETS.map((p) => p.id) as [string, ...string[]];

export function getServicePreset(id: string): ServicePreset | undefined {
  return SERVICE_PRESETS.find((p) => p.id === id);
}
