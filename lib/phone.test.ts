import { describe, expect, it } from "vitest";
import { normalizeWhatsapp } from "./phone";

describe("normalizeWhatsapp", () => {
  it("mengubah berbagai format ke 62xxx", () => {
    expect(normalizeWhatsapp("081234567890")).toBe("6281234567890");
    expect(normalizeWhatsapp("0812-3456-7890")).toBe("6281234567890");
    expect(normalizeWhatsapp("+62 812 3456 7890")).toBe("6281234567890");
    expect(normalizeWhatsapp("6281234567890")).toBe("6281234567890");
    expect(normalizeWhatsapp("81234567890")).toBe("6281234567890");
  });

  it("menolak nomor yang bukan seluler Indonesia", () => {
    expect(normalizeWhatsapp("0211234567")).toBeNull(); // telepon rumah
    expect(normalizeWhatsapp("+1 555 123 4567")).toBeNull();
    expect(normalizeWhatsapp("0812")).toBeNull();
    expect(normalizeWhatsapp("")).toBeNull();
  });
});

describe("formatWhatsappLocal & freelancerContactText", () => {
  it("memformat nomor untuk dicetak", async () => {
    const { formatWhatsappLocal, freelancerContactText } = await import("./phone");
    expect(formatWhatsappLocal("6281234567890")).toBe("0812 3456 7890");
    expect(freelancerContactText("6281234567890")).toBe("WhatsApp 0812 3456 7890");
    expect(freelancerContactText(null, "a@b.id")).toBe("Email a@b.id");
    expect(freelancerContactText(null, null)).toBeNull();
  });
});
