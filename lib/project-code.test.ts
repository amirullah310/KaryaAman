import { describe, expect, it } from "vitest";
import {
  PROJECT_CODE_ALPHABET,
  PROJECT_CODE_PATTERN,
  generateProjectCode,
} from "./project-code";

describe("generateProjectCode", () => {
  it("berformat KA- diikuti 5 karakter dari alfabet", () => {
    for (let i = 0; i < 500; i++) {
      expect(generateProjectCode()).toMatch(PROJECT_CODE_PATTERN);
    }
  });

  it("tidak memakai karakter ambigu 0, O, 1, I, L", () => {
    expect(PROJECT_CODE_ALPHABET).not.toMatch(/[0O1IL]/);
    for (let i = 0; i < 500; i++) {
      const suffix = generateProjectCode().slice(3); // buang awalan "KA-"
      expect(suffix).not.toMatch(/[0O1IL]/);
    }
  });

  it("deterministik jika sumber acak diganti", () => {
    expect(generateProjectCode(() => 0)).toBe("KA-22222");
    expect(generateProjectCode(() => PROJECT_CODE_ALPHABET.length - 1)).toBe("KA-ZZZZZ");
  });

  it("cukup acak: 1000 kode hampir semuanya unik", () => {
    const codes = new Set(Array.from({ length: 1000 }, () => generateProjectCode()));
    expect(codes.size).toBeGreaterThan(990);
  });
});
