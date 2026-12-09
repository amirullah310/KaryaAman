import { describe, expect, it } from "vitest";
import { canonicalJson, hashContractTerms, verificationCode } from "./hash";

describe("canonicalJson", () => {
  it("mengurutkan kunci secara rekursif", () => {
    expect(canonicalJson({ b: 1, a: { d: [3, 1], c: null } })).toBe('{"a":{"c":null,"d":[3,1]},"b":1}');
  });

  it("urutan array dipertahankan", () => {
    expect(canonicalJson(["b", "a"])).toBe('["b","a"]');
  });

  it("mengabaikan nilai undefined seperti JSON.stringify", () => {
    expect(canonicalJson({ a: 1, b: undefined })).toBe('{"a":1}');
  });

  it("meng-escape string dengan benar", () => {
    expect(canonicalJson({ t: 'Kopi "Senja"\n' })).toBe(String.raw`{"t":"Kopi \"Senja\"\n"}`);
  });
});

describe("hashContractTerms", () => {
  it("urutan kunci tidak memengaruhi hash", () => {
    expect(hashContractTerms({ a: 1, b: { c: 2, d: 3 } })).toBe(
      hashContractTerms({ b: { d: 3, c: 2 }, a: 1 }),
    );
  });

  it("perubahan kecil mengubah hash", () => {
    expect(hashContractTerms({ price: 1500000 })).not.toBe(hashContractTerms({ price: 1500001 }));
  });

  it("menghasilkan hex 64 karakter dan kode verifikasi 8 karakter", () => {
    const h = hashContractTerms({ x: 1 });
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(verificationCode(h)).toBe(h.slice(0, 8).toUpperCase());
  });
});
