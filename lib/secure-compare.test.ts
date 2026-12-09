import { describe, expect, it } from "vitest";
import { safeEqual } from "./secure-compare";

describe("safeEqual", () => {
  it("true untuk string yang sama", () => {
    expect(safeEqual("rahasia-panjang", "rahasia-panjang")).toBe(true);
  });

  it("false untuk string berbeda dengan panjang sama", () => {
    expect(safeEqual("rahasia-panjang", "rahasia-panjanG")).toBe(false);
  });

  it("false untuk panjang berbeda tanpa melempar error", () => {
    expect(safeEqual("pendek", "jauh-lebih-panjang")).toBe(false);
  });

  it("false untuk string kosong vs rahasia", () => {
    expect(safeEqual("", "rahasia")).toBe(false);
  });
});
