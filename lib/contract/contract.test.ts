import { describe, expect, it } from "vitest";
import {
  ContractTermsSchema,
  buildContractTerms,
  contractFormSchema,
  termsToFormInput,
  type ContractFormInput,
} from "./schema";
import { buildContractArticles } from "./articles";
import { hashContractTerms } from "./hash";
import { SERVICE_PRESETS } from "./presets";

const formInput: ContractFormInput = {
  serviceType: "logo",
  title: "Logo Kedai Kopi Senja",
  clientName: "Kedai Kopi Senja",
  clientContact: "",
  scope: "Merancang logo untuk identitas merek kedai kopi, termasuk eksplorasi 3 konsep.",
  deliverables: [{ value: "Logo utama" }, { value: "Logo hitam putih" }],
  fileFormats: "AI, SVG, PNG",
  startDate: "2026-12-11",
  deadline: "2026-12-20",
  price: "1.500.000",
  maxRevisions: "2",
  extraRevisionFee: "150.000",
  paymentDueDays: "3",
  cancellationFeePercent: "30",
  portfolioAllowed: true,
  notes: "",
};

function makeTerms(overrides: Partial<ContractFormInput> = {}) {
  const form = contractFormSchema.parse({ ...formInput, ...overrides });
  return buildContractTerms({
    form,
    projectCode: "KA-7F3K2",
    freelancer: { name: "Amirullah", profession: "Desainer logo", contact: "WhatsApp 081234567890" },
  });
}

describe("contractFormSchema", () => {
  it("menolak tenggat sebelum tanggal mulai", () => {
    const r = contractFormSchema.safeParse({ ...formInput, deadline: "2026-12-01" });
    expect(r.success).toBe(false);
  });

  it("menolak daftar hasil kosong", () => {
    expect(contractFormSchema.safeParse({ ...formInput, deliverables: [] }).success).toBe(false);
  });

  it("menolak jenis jasa yang tidak dikenal", () => {
    expect(contractFormSchema.safeParse({ ...formInput, serviceType: "hack" }).success).toBe(false);
  });
});

describe("buildContractTerms", () => {
  it("menghasilkan snapshot yang lolos ContractTermsSchema", () => {
    const terms = makeTerms();
    expect(ContractTermsSchema.safeParse(terms).success).toBe(true);
    expect(terms.fee.price).toBe(1_500_000);
    expect(terms.project.deliverables).toEqual(["Logo utama", "Logo hitam putih"]);
    expect(terms.client.contact).toBeNull();
  });

  it("hash stabil untuk input yang sama", () => {
    expect(hashContractTerms(makeTerms())).toBe(hashContractTerms(makeTerms()));
  });

  it("bolak-balik terms → form → terms menghasilkan hash yang sama", () => {
    const terms = makeTerms();
    const again = buildContractTerms({
      form: contractFormSchema.parse(termsToFormInput(terms)),
      projectCode: terms.project.code,
      freelancer: terms.freelancer,
    });
    expect(hashContractTerms(again)).toBe(hashContractTerms(terms));
  });
});

describe("buildContractArticles", () => {
  it("selalu 9 pasal berurutan", () => {
    const articles = buildContractArticles(makeTerms());
    expect(articles.map((a) => a.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("memuat harga, biaya revisi, dan biaya pembatalan yang benar", () => {
    const text = JSON.stringify(buildContractArticles(makeTerms())).replace(/\s/g, " ");
    expect(text).toContain("Rp 1.500.000");
    expect(text).toContain("2 kali revisi");
    expect(text).toContain("Rp 150.000 per revisi");
    expect(text).toContain("30% dari nilai pekerjaan (Rp 450.000)");
  });

  it("revisi tambahan ditutup jika biaya 0", () => {
    const text = JSON.stringify(buildContractArticles(makeTerms({ extraRevisionFee: "0" })));
    expect(text).toContain("tidak tersedia");
  });

  it("blok persetujuan + kode verifikasi muncul jika sudah disetujui", () => {
    const terms = makeTerms();
    const hash = hashContractTerms(terms);
    const articles = buildContractArticles(terms, {
      termsHash: hash,
      acceptance: { name: "Sinta", acceptedAt: "2026-12-11T07:30:00Z", ip: "203.0.113.5" },
    });
    const pasal9 = articles[8].paragraphs.join(" ");
    expect(pasal9).toContain("Sinta");
    expect(pasal9).toContain("14.30"); // 07.30 UTC = 14.30 WIB
    expect(pasal9).toContain("203.0.113.5");
    expect(pasal9).toContain(hash.slice(0, 8).toUpperCase());
  });
});

describe("presets", () => {
  it("setiap preset punya id unik", () => {
    const ids = SERVICE_PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
