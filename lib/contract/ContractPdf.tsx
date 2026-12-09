import { Document, Font, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { CONTRACT_DISCLAIMER, type ContractArticle } from "./articles";

/**
 * Dokumen PDF kontrak (@react-pdf/renderer). Font memakai Helvetica bawaan
 * PDF, jadi tidak perlu file font tambahan di server.
 * Isi pasal datang dari buildContractArticles(): identik dengan tampilan web.
 */

// Pemenggal kata bawaan react-pdf memakai aturan bahasa Inggris, sehingga
// kata Indonesia terpotong aneh ("Mer-ancang"). Kata tidak dipenggal sama sekali.
Font.registerHyphenationCallback((word) => [word]);

const INK = "#111111";
const PRIMARY = "#111111"; // kuning merek tidak terbaca sebagai teks di kertas putih
const MUTED = "#4B5D66";
const BORDER = "#DDE5E3";

const styles = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingBottom: 64,
    paddingHorizontal: 56,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: INK,
    // Catatan: lineHeight TIDAK dipasang di Page. Jika dipasang di sini,
    // footer `fixed` yang diposisikan absolut tidak dirender (perilaku
    // react-pdf, ditemukan saat pengujian). lineHeight dipasang per teks
    // dalam satuan poin (14pt untuk font 10pt ≈ spasi 1,4).
  },
  brand: { fontSize: 9, color: PRIMARY, fontFamily: "Helvetica-Bold", letterSpacing: 1 },
  title: { marginTop: 6, fontSize: 15, fontFamily: "Helvetica-Bold", textAlign: "center" },
  subtitle: { marginTop: 2, fontSize: 9, color: MUTED, textAlign: "center" },
  divider: { marginVertical: 14, borderBottomWidth: 1, borderBottomColor: BORDER },
  article: { marginBottom: 10 },
  articleTitle: { fontFamily: "Helvetica-Bold", marginBottom: 2, lineHeight: "14pt" },
  paragraph: { marginBottom: 2, textAlign: "justify", lineHeight: "14pt" },
  listItem: { flexDirection: "row", marginBottom: 1, paddingLeft: 8 },
  bullet: { width: 10, lineHeight: "14pt" },
  listText: { flex: 1, lineHeight: "14pt" },
  approval: {
    marginTop: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: PRIMARY,
    borderRadius: 6,
  },
  approvalPending: { borderColor: BORDER },
  verifyRow: { marginTop: 6, fontSize: 9, color: MUTED },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 56,
    right: 56,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: MUTED,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingTop: 6,
  },
});

export type ContractPdfProps = {
  articles: ContractArticle[];
  projectCode: string;
  version: number;
  accepted: boolean;
  verificationCode: string;
  verifyUrl: string;
};

export function ContractPdf({ articles, projectCode, version, accepted, verificationCode, verifyUrl }: ContractPdfProps) {
  return (
    <Document
      title={`Kontrak ${projectCode} v${version}`}
      author="KaryaAman"
      subject="Perjanjian Kerja Jasa Kreatif"
      creator="KaryaAman"
      producer="KaryaAman"
    >
      <Page size="A4" style={styles.page}>
        <Text style={styles.brand}>KARYAAMAN</Text>
        <Text style={styles.title}>PERJANJIAN KERJA JASA KREATIF</Text>
        <Text style={styles.subtitle}>
          Nomor {projectCode}/V{version} · {accepted ? "Telah disetujui" : "Belum disetujui"}
        </Text>
        <View style={styles.divider} />

        {articles.map((a) => {
          const isApproval = a.number === 9;
          return (
            // wrap={false} pada blok persetujuan: jangan terpotong ke halaman berikutnya.
            <View key={a.number} style={styles.article} wrap={!isApproval}>
              <Text style={styles.articleTitle}>
                Pasal {a.number}: {a.title}
              </Text>
              <View style={isApproval ? [styles.approval, ...(accepted ? [] : [styles.approvalPending])] : []}>
                {a.paragraphs.map((p, i) => (
                  <Text key={i} style={styles.paragraph}>
                    {p}
                  </Text>
                ))}
                {a.list?.map((item, i) => (
                  <View key={i} style={styles.listItem}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.listText}>{item}</Text>
                  </View>
                ))}
                {isApproval && (
                  <Text style={styles.verifyRow}>
                    Cek keaslian dokumen di {verifyUrl} dengan kode {verificationCode}.
                  </Text>
                )}
              </View>
            </View>
          );
        })}

        {/* Footer di SETIAP halaman (fixed) sesuai PRD F3 */}
        <View style={styles.footer} fixed>
          <Text>{CONTRACT_DISCLAIMER}</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber}/${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
