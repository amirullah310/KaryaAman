import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { hashClientToken, isValidClientTokenFormat } from "@/lib/client-token";
import type { Tables } from "@/lib/supabase/database.types";
import { findLatestReady } from "@/lib/revisions";

/**
 * Otorisasi klien (tanpa akun): token di URL → hash → cari proyek.
 *
 * Dipakai oleh halaman /p/[token] dan SEMUA endpoint /api/client/[token]/**.
 * Memakai service role karena klien tidak punya sesi Supabase; karena itu
 * fungsi ini adalah satu-satunya gerbang, dan setiap pemanggil wajib
 * memakai project.id hasil fungsi ini (bukan ID dari input klien).
 *
 * Token salah/kedaluwarsa (sudah diganti) dan token tidak ada sama-sama null,
 * sehingga respons tidak membocorkan informasi apa pun.
 */
export async function resolveClientToken(token: string): Promise<Tables<"projects"> | null> {
  if (!isValidClientTokenFormat(token)) return null;

  const admin = createAdminClient();
  const { data } = await admin
    .from("projects")
    .select("*")
    .eq("client_token_hash", hashClientToken(token))
    .maybeSingle();

  return data;
}

/** Data profil freelancer yang BOLEH dilihat klien (tanpa rekening sebelum waktunya). */
export async function getFreelancerPublicProfile(freelancerId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("profiles")
    .select("full_name, profession, whatsapp")
    .eq("id", freelancerId)
    .maybeSingle();
  return data;
}

/** Kontrak yang berlaku: versi 'sent' atau 'accepted' (maksimal satu, dijaga unique index). */
export async function getCurrentContract(projectId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("contracts")
    .select("*")
    .eq("project_id", projectId)
    .in("status", ["sent", "accepted"])
    .maybeSingle();
  return data;
}

/** IP klien dari header proxy Vercel. Hanya untuk jejak persetujuan, bukan otorisasi. */
export function getClientIp(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim().slice(0, 64);
  return headers.get("x-real-ip")?.slice(0, 64) ?? null;
}

/**
 * Daftar karya yang BOLEH dilihat klien: hanya versi `ready`, dan hanya kolom
 * yang aman. `original_path` dan `preview_path` sengaja tidak dipilih, agar
 * path bucket `originals` tidak mungkin ikut terkirim ke klien (invarian 4).
 * Preview diakses lewat endpoint bertoken yang membuat signed URL.
 */
export async function getClientDeliverables(projectId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("deliverables")
    .select("id, version, mime_type, original_filename, status, client_decision, decided_at, created_at")
    .eq("project_id", projectId)
    .eq("status", "ready")
    .order("version", { ascending: false });
  if (error) console.error("[klien] gagal memuat karya:", error.message);
  return data ?? [];
}

export type ClientDeliverable = Awaited<ReturnType<typeof getClientDeliverables>>[number];

/** Riwayat permintaan revisi proyek, urut dari ronde pertama. */
export async function getRevisionRequests(projectId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("revision_requests")
    .select("id, deliverable_id, round, notes, is_extra, created_at")
    .eq("project_id", projectId)
    .order("round", { ascending: true });
  if (error) console.error("[klien] gagal memuat revisi:", error.message);
  return data ?? [];
}

type DecidableResult =
  | { ok: true; deliverable: { id: string; version: number } }
  | { ok: false; status: 404 | 409; error: string };

/**
 * Memastikan karya `deliverableId` adalah versi yang SAAT INI boleh diputuskan
 * klien (PRD F5): versi `ready` terbaru milik proyek ini, dan belum diputuskan.
 * Dipakai endpoint "minta revisi" dan "setujui hasil".
 */
export async function getDecidableDeliverable(projectId: string, deliverableId: string): Promise<DecidableResult> {
  const admin = createAdminClient();
  const { data: items, error } = await admin
    .from("deliverables")
    .select("id, version, status, client_decision")
    .eq("project_id", projectId);
  if (error) console.error("[klien] gagal memuat karya:", error.message);

  const list = items ?? [];
  if (!list.some((d) => d.id === deliverableId)) {
    return { ok: false, status: 404, error: "Karya tidak ditemukan." };
  }
  const latest = findLatestReady(list);
  if (!latest || latest.id !== deliverableId) {
    return { ok: false, status: 409, error: "Sudah ada versi yang lebih baru. Muat ulang halaman." };
  }
  if (latest.client_decision) {
    return { ok: false, status: 409, error: "Versi ini sudah kamu putuskan sebelumnya." };
  }
  return { ok: true, deliverable: { id: latest.id, version: latest.version } };
}
