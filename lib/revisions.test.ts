import { describe, expect, it } from "vitest";
import {
  describeNextRevision,
  evaluateRevisionRequest,
  findLatestReady,
  remainingFreeRevisions,
  revisionRequestSchema,
} from "./revisions";

const free2 = { maxRevisions: 2, extraRevisionFee: 0 };
const paid1 = { maxRevisions: 1, extraRevisionFee: 150_000 };

describe("describeNextRevision", () => {
  it("revisi dalam batas kontrak gratis, dengan sisa yang benar", () => {
    expect(describeNextRevision(0, free2)).toEqual({ kind: "free", round: 1, remainingFree: 2 });
    expect(describeNextRevision(1, free2)).toEqual({ kind: "free", round: 2, remainingFree: 1 });
  });

  it("melewati batas dengan biaya > 0 menjadi berbayar", () => {
    expect(describeNextRevision(1, paid1)).toEqual({ kind: "extra", round: 2, fee: 150_000 });
  });

  it("melewati batas dengan biaya 0 diblokir", () => {
    expect(describeNextRevision(2, free2)).toEqual({ kind: "blocked", round: 3 });
  });

  it("kontrak tanpa revisi gratis langsung berbayar/diblokir", () => {
    expect(describeNextRevision(0, { maxRevisions: 0, extraRevisionFee: 0 }).kind).toBe("blocked");
    expect(describeNextRevision(0, { maxRevisions: 0, extraRevisionFee: 1 }).kind).toBe("extra");
  });
});

describe("evaluateRevisionRequest", () => {
  it("mengizinkan revisi gratis tanpa centang biaya", () => {
    expect(evaluateRevisionRequest({ previousRounds: 0, policy: paid1, acceptExtraFee: false })).toEqual({
      allowed: true,
      round: 1,
      isExtra: false,
    });
  });

  it("revisi berbayar wajib disetujui biayanya", () => {
    expect(evaluateRevisionRequest({ previousRounds: 1, policy: paid1, acceptExtraFee: false })).toEqual({
      allowed: false,
      reason: "extra_fee_not_accepted",
    });
    expect(evaluateRevisionRequest({ previousRounds: 1, policy: paid1, acceptExtraFee: true })).toEqual({
      allowed: true,
      round: 2,
      isExtra: true,
    });
  });

  it("batas habis dan biaya 0 → ditolak walau klien mencentang", () => {
    expect(evaluateRevisionRequest({ previousRounds: 2, policy: free2, acceptExtraFee: true })).toEqual({
      allowed: false,
      reason: "limit_reached",
    });
  });
});

describe("remainingFreeRevisions", () => {
  it("tidak pernah negatif", () => {
    expect(remainingFreeRevisions(0, 2)).toBe(2);
    expect(remainingFreeRevisions(2, 2)).toBe(0);
    expect(remainingFreeRevisions(5, 2)).toBe(0);
  });
});

describe("findLatestReady", () => {
  it("memilih versi terbesar yang ready, melewati yang gagal/diproses", () => {
    const items = [
      { version: 1, status: "ready" },
      { version: 3, status: "failed" },
      { version: 2, status: "ready" },
      { version: 4, status: "processing" },
    ];
    expect(findLatestReady(items)?.version).toBe(2);
  });

  it("null jika belum ada yang ready", () => {
    expect(findLatestReady([{ version: 1, status: "uploading" }])).toBeNull();
  });
});

describe("revisionRequestSchema", () => {
  it("memangkas spasi dan menolak catatan kosong", () => {
    expect(revisionRequestSchema.safeParse({ notes: "   " }).success).toBe(false);
    expect(revisionRequestSchema.parse({ notes: "  ganti warna " })).toEqual({
      notes: "ganti warna",
      acceptExtraFee: false,
    });
  });

  it("menolak catatan lebih dari 2000 karakter", () => {
    expect(revisionRequestSchema.safeParse({ notes: "a".repeat(2001) }).success).toBe(false);
  });
});
