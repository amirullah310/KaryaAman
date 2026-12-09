import { describe, expect, it } from "vitest";
import {
  CLIENT_TOKEN_LENGTH,
  generateClientToken,
  hashClientToken,
  isValidClientTokenFormat,
} from "./client-token";

describe("client token", () => {
  it("token 43 karakter base64url dan hash cocok", () => {
    const { token, hash } = generateClientToken();
    expect(token).toHaveLength(CLIENT_TOKEN_LENGTH);
    expect(isValidClientTokenFormat(token)).toBe(true);
    expect(hash).toBe(hashClientToken(token));
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("hash tidak sama dengan token (token mentah tidak disimpan)", () => {
    const { token, hash } = generateClientToken();
    expect(hash).not.toContain(token);
  });

  it("setiap token unik", () => {
    const set = new Set(Array.from({ length: 1000 }, () => generateClientToken().token));
    expect(set.size).toBe(1000);
  });

  it("vektor uji SHA-256 yang diketahui", () => {
    expect(hashClientToken("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("menolak format yang salah", () => {
    expect(isValidClientTokenFormat("pendek")).toBe(false);
    expect(isValidClientTokenFormat("a".repeat(42) + "=")).toBe(false);
    expect(isValidClientTokenFormat("a".repeat(42) + "/")).toBe(false);
    expect(isValidClientTokenFormat("a".repeat(44))).toBe(false);
    expect(isValidClientTokenFormat("../../" + "a".repeat(37))).toBe(false);
  });
});
