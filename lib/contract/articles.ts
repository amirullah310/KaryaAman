import type { ContractTerms } from "./schema";
import { verificationCode } from "./verification";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";

/**
 * Teks pasal-pasal kontrak, disusun dari snapshot syarat.
 *
 * SATU sumber kebenaran untuk tiga tampilan: pratinjau di dashboard, halaman
 * klien, dan PDF. Karena ketiganya memanggil fungsi yang sama, isi yang dibaca
 * klien di web dijamin identik dengan isi PDF.
 */
export type ContractArticle = {
  number: number;
  title: string;
  paragraphs: string[];
  list?: string[];
};

export type ContractAcceptance = {
  name: string;
  acceptedAt: string;
  ip: string | null;
};

export const CONTRACT_DISCLAIMER =
  "Dokumen ini adalah draf perjanjian sederhana dan bukan nasihat hukum.";

export function buildContractArticles(
  terms: ContractTerms,
  options: { termsHash?: string; acceptance?: ContractAcceptance | null } = {},
): ContractArticle[] {
  const { freelancer, client, project, fee, revisions, timeline, ip } = terms;
  const price = formatRupiah(fee.price);
  const cancellationAmount = formatRupiah(Math.round((fee.price * terms.cancellation_fee_percent) / 100));

  // ---- Pasal 4: kalimat revisi bergantung pada angka kontrak ----
  const revisionParagraphs: string[] = [
    revisions.max_revisions > 0
      ? `Pihak Kedua berhak atas ${revisions.max_revisions} kali revisi tanpa biaya tambahan.`
      : "Kontrak ini tidak mencakup revisi tanpa biaya.",
    revisions.extra_revision_fee > 0
      ? `Revisi berikutnya dikenakan biaya ${formatRupiah(revisions.extra_revision_fee)} per revisi dan ditambahkan ke tagihan akhir.`
      : "Revisi di luar batas tersebut tidak tersedia, kecuali disepakati melalui kontrak baru.",
    "Permintaan revisi diajukan melalui halaman proyek KaryaAman dan dihitung otomatis oleh sistem.",
  ];

  // ---- Pasal 9: blok persetujuan elektronik ----
  const acceptance = options.acceptance;
  const approvalParagraphs = acceptance
    ? [
        `Kontrak ini disetujui secara elektronik oleh ${acceptance.name} pada ${formatDateTime(acceptance.acceptedAt)} WIB${acceptance.ip ? ` dari alamat IP ${acceptance.ip}` : ""}.`,
        "Persetujuan dilakukan dengan mengetik nama lengkap dan mencentang pernyataan setuju; jejaknya tersimpan di sistem dan tidak dapat diubah.",
      ]
    : [
        "Kontrak ini belum disetujui.",
        "Persetujuan dilakukan dengan mengetik nama lengkap dan mencentang pernyataan setuju di halaman proyek KaryaAman.",
      ];
  if (options.termsHash) {
    approvalParagraphs.push(`Kode verifikasi dokumen: ${verificationCode(options.termsHash)}.`);
  }

  return [
    {
      number: 1,
      title: "Para Pihak",
      paragraphs: [
        `Pihak Pertama (Freelancer): ${freelancer.name}${freelancer.profession ? `, ${freelancer.profession}` : ""}, kontak ${freelancer.contact}.`,
        `Pihak Kedua (Klien): ${client.name}${client.contact ? `, kontak ${client.contact}` : ""}.`,
        "Para Pihak sepakat mengikatkan diri dalam perjanjian kerja jasa kreatif dengan ketentuan berikut.",
      ],
    },
    {
      number: 2,
      title: "Ruang Lingkup Pekerjaan",
      paragraphs: [
        `Pihak Pertama mengerjakan proyek “${project.title}” (kode ${project.code}) dengan ruang lingkup: ${project.scope}`,
        "Hasil yang diserahkan:",
      ],
      list: project.deliverables,
    },
    {
      number: 3,
      title: "Nilai Pekerjaan & Pembayaran",
      paragraphs: [
        `Nilai pekerjaan adalah ${price}.`,
        `Pembayaran dilakukan paling lambat ${fee.payment_due_days} hari setelah Pihak Kedua menyetujui hasil akhir, melalui transfer ke rekening Pihak Pertama atau pembayaran online di KaryaAman.`,
        "Selama pembayaran belum lunas, Pihak Kedua hanya menerima pratinjau ber-watermark. File asli diserahkan setelah pembayaran lunas.",
      ],
    },
    { number: 4, title: "Revisi", paragraphs: revisionParagraphs },
    {
      number: 5,
      title: "Jangka Waktu",
      paragraphs: [
        timeline.deadline
          ? `Pekerjaan dimulai ${formatDate(timeline.start_date)} dan diselesaikan paling lambat ${formatDate(timeline.deadline)}.`
          : `Pekerjaan dimulai ${formatDate(timeline.start_date)} dengan tenggat yang disepakati bersama.`,
        `Format file hasil akhir: ${project.file_formats}.`,
        "Waktu menunggu tanggapan atau materi dari Pihak Kedua tidak dihitung sebagai keterlambatan Pihak Pertama.",
      ],
    },
    {
      number: 6,
      title: "Hak Penggunaan Karya",
      paragraphs: [
        "Sebelum pembayaran lunas, seluruh hak atas karya tetap dimiliki Pihak Pertama.",
        "Setelah pembayaran lunas, hak penggunaan karya berpindah kepada Pihak Kedua.",
        ip.portfolio_allowed
          ? "Pihak Pertama boleh menampilkan karya ini dalam portofolionya."
          : "Pihak Pertama tidak akan menampilkan karya ini dalam portofolio tanpa izin tertulis Pihak Kedua.",
      ],
    },
    {
      number: 7,
      title: "Pembatalan",
      paragraphs: [
        terms.cancellation_fee_percent > 0
          ? `Jika Pihak Kedua membatalkan setelah pekerjaan dimulai, Pihak Kedua membayar biaya pembatalan sebesar ${terms.cancellation_fee_percent}% dari nilai pekerjaan (${cancellationAmount}).`
          : "Pihak Kedua dapat membatalkan pekerjaan tanpa biaya pembatalan.",
        "Jika Pihak Pertama membatalkan, tidak ada biaya yang dibebankan kepada Pihak Kedua.",
      ],
    },
    {
      number: 8,
      title: "Penyelesaian Perselisihan",
      paragraphs: [
        "Perselisihan diselesaikan secara musyawarah untuk mufakat.",
        "Riwayat aktivitas proyek di KaryaAman (persetujuan, revisi, dan pembayaran) dapat dijadikan rujukan bersama.",
        ...(terms.notes ? [`Ketentuan tambahan: ${terms.notes}`] : []),
      ],
    },
    { number: 9, title: "Persetujuan Elektronik", paragraphs: approvalParagraphs },
  ];
}
