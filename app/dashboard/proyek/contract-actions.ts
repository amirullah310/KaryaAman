"use server";

import { revalidatePath } from "next/cache";
import { getOwnedProject } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateClientToken } from "@/lib/client-token";
import { hashContractTerms } from "@/lib/contract/hash";
import {
  ContractTermsSchema,
  buildContractTerms,
  contractFormSchema,
} from "@/lib/contract/schema";
import { logEvent } from "@/lib/events";
import { freelancerContactText } from "@/lib/phone";
import type { Database } from "@/lib/supabase/database.types";

type SendContractArgs = Database["public"]["Functions"]["send_contract"]["Args"];

export type SendContractResult =
  | { ok: true; token: string | null; version: number }
  | { ok: false; error: string };

/**
 * Mengirim kontrak ke klien (pertama kali) atau merevisinya (versi baru)
 * selama klien belum menyetujui.
 *
 * Urutan pemeriksaan (AGENTS.md invarian 6):
 *  a. identitas  → sesi freelancer (getOwnedProject)
 *  b. kepemilikan → proyek milik user ini (RLS + filter freelancer_id)
 *  c. status     → hanya draft (kirim) atau awaiting_agreement (revisi)
 */
export async function sendContract(projectId: string, input: unknown): Promise<SendContractResult> {
  const owned = await getOwnedProject(projectId);
  if (!owned) return { ok: false, error: "Proyek tidak ditemukan." };
  const { user, project } = owned;

  const isFirstSend = project.status === "draft";
  if (!isFirstSend && project.status !== "awaiting_agreement") {
    return { ok: false, error: "Kontrak yang sudah disetujui klien tidak bisa diubah." };
  }

  const parsed = contractFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Isian kontrak belum valid." };
  }

  // Data Pihak Pertama diambil dari profil di server, bukan dari form,
  // supaya freelancer tidak bisa mencantumkan identitas palsu lewat request.
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, profession, whatsapp")
    .eq("id", user.id)
    .maybeSingle();

  const contact = freelancerContactText(profile?.whatsapp ?? null, user.email);
  if (!profile || profile.full_name.trim().length < 2 || !contact) {
    return { ok: false, error: "Lengkapi nama dan nomor WhatsApp di halaman Profil dulu." };
  }

  const terms = buildContractTerms({
    form: parsed.data,
    projectCode: project.code,
    freelancer: { name: profile.full_name.trim(), profession: profile.profession, contact },
  });

  // Pertahanan tambahan: snapshot yang akan dibekukan harus lolos skema penuh.
  const checked = ContractTermsSchema.safeParse(terms);
  if (!checked.success) {
    console.error("[kontrak] snapshot tidak valid:", checked.error.issues);
    return { ok: false, error: "Isian kontrak belum valid." };
  }

  const termsHash = hashContractTerms(checked.data);
  // Token baru hanya saat kirim pertama. Revisi memakai link yang sama,
  // jadi klien cukup memuat ulang halamannya.
  const newToken = isFirstSend ? generateClientToken() : null;

  // Fungsi SQL send_contract menjalankan semuanya dalam SATU transaksi:
  // versi lama → superseded, kontrak baru → sent, proyek → awaiting_agreement.
  const admin = createAdminClient();
  // Generator tipe Supabase menganggap semua parameter SQL wajib string,
  // padahal p_token_hash boleh null (= pertahankan link lama saat revisi).
  // Karena itu objek argumen di-assert ke tipe Args secara eksplisit.
  const args = {
    p_project_id: project.id,
    p_freelancer_id: user.id,
    p_terms: checked.data,
    p_terms_hash: termsHash,
    p_token_hash: newToken?.hash ?? null,
  } as SendContractArgs;
  const { data, error } = await admin.rpc("send_contract", args);

  const row = data?.[0];
  if (error || !row) {
    console.error("[kontrak] send_contract gagal:", error?.message);
    return {
      ok: false,
      error:
        error?.message === "invalid_status"
          ? "Status proyek sudah berubah. Muat ulang halaman."
          : "Kontrak gagal dikirim. Coba lagi.",
    };
  }

  await logEvent(project.id, "freelancer", isFirstSend ? "contract_sent" : "contract_revised", {
    version: row.contract_version,
  });

  revalidatePath(`/dashboard/proyek/${project.id}`);
  revalidatePath("/dashboard");

  // Token mentah dikembalikan SEKALI ke browser freelancer untuk dibagikan,
  // lalu dilupakan server (yang tersimpan hanya hash-nya).
  return { ok: true, token: newToken?.token ?? null, version: row.contract_version };
}

export type RotateLinkResult = { ok: true; token: string } | { ok: false; error: string };

/**
 * Membuat link klien baru. Link lama langsung tidak berlaku karena hash di
 * database diganti. Dipakai jika link hilang (token tidak bisa ditampilkan
 * ulang) atau tersebar ke orang yang salah.
 */
export async function rotateClientLink(projectId: string): Promise<RotateLinkResult> {
  const owned = await getOwnedProject(projectId);
  if (!owned) return { ok: false, error: "Proyek tidak ditemukan." };
  const { user, project } = owned;

  if (project.status === "draft" || project.status === "cancelled" || !project.client_token_hash) {
    return { ok: false, error: "Kirim kontrak terlebih dahulu." };
  }

  const { token, hash } = generateClientToken();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .update({ client_token_hash: hash, client_token_created_at: new Date().toISOString() })
    .eq("id", project.id)
    .eq("freelancer_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("[kontrak] rotasi link gagal:", error?.message);
    return { ok: false, error: "Link baru gagal dibuat. Coba lagi." };
  }

  await logEvent(project.id, "freelancer", "client_link_rotated");
  revalidatePath(`/dashboard/proyek/${project.id}`);
  return { ok: true, token };
}
