import { describe, expect, it } from "vitest";
import { profileSchema, projectSchema } from "./schemas";

const validProject = {
  title: "Logo Kedai Kopi Senja",
  clientName: "Kedai Kopi Senja",
  clientContact: "",
  price: "1.500.000",
  deadline: "2026-12-20",
  maxRevisions: "2",
  extraRevisionFee: "150.000",
};

describe("projectSchema", () => {
  it("mengubah input teks form menjadi angka bulat", () => {
    const r = projectSchema.parse(validProject);
    expect(r.price).toBe(1_500_000);
    expect(r.extraRevisionFee).toBe(150_000);
    expect(r.maxRevisions).toBe(2);
    expect(r.clientContact).toBeNull();
  });

  it("hasil parse bisa diparse ulang (dipakai server action)", () => {
    const once = projectSchema.parse(validProject);
    expect(projectSchema.parse(once)).toEqual(once);
  });

  it("menolak batas revisi > 10 dan harga kosong", () => {
    expect(projectSchema.safeParse({ ...validProject, maxRevisions: "11" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...validProject, price: "" }).success).toBe(false);
  });

  it("tenggat kosong menjadi null, tanggal ngawur ditolak", () => {
    expect(projectSchema.parse({ ...validProject, deadline: "" }).deadline).toBeNull();
    expect(projectSchema.safeParse({ ...validProject, deadline: "2026-13-40" }).success).toBe(false);
  });
});

describe("profileSchema", () => {
  const base = {
    fullName: "Amirullah",
    profession: "",
    whatsapp: "0812 3456 7890",
    bankName: "",
    bankAccountNumber: "",
    bankAccountName: "",
  };

  it("menormalkan WhatsApp dan mengosongkan rekening", () => {
    const r = profileSchema.parse(base);
    expect(r.whatsapp).toBe("6281234567890");
    expect(r.bankName).toBeNull();
  });

  it("rekening harus lengkap atau kosong semua", () => {
    expect(profileSchema.safeParse({ ...base, bankName: "BCA" }).success).toBe(false);
    expect(
      profileSchema.safeParse({
        ...base,
        bankName: "BCA",
        bankAccountNumber: "1234 5678 90",
        bankAccountName: "Amirullah",
      }).success,
    ).toBe(true);
  });
});
