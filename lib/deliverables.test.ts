import { describe, expect, it } from "vitest";
import {
  MAX_DELIVERABLE_BYTES,
  deliverableUploadSchema,
  isDetectedTypeAccepted,
  originalPath,
  previewPath,
} from "./deliverables";

const projectId = "6f1c2a4e-1b2c-4d3e-8f90-123456789abc";
const deliverableId = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";

describe("deliverableUploadSchema", () => {
  const valid = { projectId, filename: "logo-final.png", mime: "image/png", size: 1024 };

  it("menerima input yang valid", () => {
    expect(deliverableUploadSchema.safeParse(valid).success).toBe(true);
  });

  it("menolak tipe di luar JPG/PNG/WEBP/PDF", () => {
    expect(deliverableUploadSchema.safeParse({ ...valid, mime: "application/zip" }).success).toBe(false);
  });

  it("menolak file lebih dari 20 MB dan file kosong", () => {
    expect(deliverableUploadSchema.safeParse({ ...valid, size: MAX_DELIVERABLE_BYTES + 1 }).success).toBe(false);
    expect(deliverableUploadSchema.safeParse({ ...valid, size: 0 }).success).toBe(false);
  });

  it("menerima tepat 20 MB", () => {
    expect(deliverableUploadSchema.safeParse({ ...valid, size: MAX_DELIVERABLE_BYTES }).success).toBe(true);
  });

  it("menolak projectId yang bukan UUID", () => {
    expect(deliverableUploadSchema.safeParse({ ...valid, projectId: "../etc" }).success).toBe(false);
  });
});

describe("path storage", () => {
  it("memakai ekstensi dari tipe, bukan nama file pengguna", () => {
    expect(originalPath(projectId, deliverableId, "image/jpeg")).toBe(`${projectId}/${deliverableId}/original.jpg`);
    expect(originalPath(projectId, deliverableId, "application/pdf")).toBe(`${projectId}/${deliverableId}/original.pdf`);
  });

  it("preview gambar selalu WEBP, preview PDF tetap PDF", () => {
    expect(previewPath(projectId, deliverableId, "image/png")).toBe(`${projectId}/${deliverableId}/preview.webp`);
    expect(previewPath(projectId, deliverableId, "application/pdf")).toBe(`${projectId}/${deliverableId}/preview.pdf`);
  });
});

describe("isDetectedTypeAccepted (magic bytes)", () => {
  it("menerima jika tipe sebenarnya sama dengan yang dinyatakan", () => {
    expect(isDetectedTypeAccepted("image/png", "image/png")).toBe(true);
  });

  it("menolak file .exe yang diganti nama menjadi .png", () => {
    expect(isDetectedTypeAccepted("image/png", "application/x-msdownload")).toBe(false);
  });

  it("menolak tipe yang diizinkan tetapi berbeda dari pernyataan", () => {
    expect(isDetectedTypeAccepted("image/png", "image/jpeg")).toBe(false);
  });

  it("menolak file yang tidak dikenali sama sekali", () => {
    expect(isDetectedTypeAccepted("application/pdf", undefined)).toBe(false);
  });
});
