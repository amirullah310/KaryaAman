import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { getSupabasePublicEnv } from "./env";

/**
 * Client Supabase dengan sesi user yang sedang login (dari cookie).
 * Memakai anon key, sehingga semua query tunduk pada Row Level Security:
 * freelancer hanya bisa membaca/mengubah baris miliknya sendiri.
 *
 * Wajib dibuat baru di setiap request — jangan disimpan di variabel global,
 * karena cookie tiap user berbeda.
 */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, anonKey } = getSupabasePublicEnv();

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Component tidak boleh menulis cookie. Aman diabaikan karena
          // proxy.ts sudah me-refresh sesi di setiap request.
        }
      },
    },
  });
}
