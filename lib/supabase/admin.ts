import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getSupabasePublicEnv } from "./env";

/**
 * Client Supabase dengan SERVICE ROLE: melewati Row Level Security.
 *
 * Hanya boleh dipakai di server (dijaga oleh `import "server-only"`, build
 * akan gagal jika file ini ter-import oleh komponen browser), dan hanya SETELAH
 * kode memeriksa otorisasi (sesi freelancer + kepemilikan, atau token klien).
 * Dipakai untuk menulis tabel turunan (kontrak, karya, pembayaran, event) dan
 * semua akses dari halaman klien yang tidak punya akun.
 */
export function createAdminClient() {
  const { url } = getSupabasePublicEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY belum diisi");
  }

  return createClient<Database>(url, serviceRoleKey, {
    // Tidak ada sesi user di client ini: jangan simpan/refresh token apa pun.
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
