import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { hashClientToken, isValidClientTokenFormat } from "@/lib/client-token";
import type { Tables } from "@/lib/supabase/database.types";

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
