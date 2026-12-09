import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";
import type { EventActor, EventType } from "@/lib/event-labels";

/**
 * Mencatat satu kejadian di linimasa proyek (tabel project_events).
 *
 * Ditulis memakai service role karena tabel ini sengaja TIDAK bisa ditulis
 * lewat sesi user (RLS hanya mengizinkan baca). Dengan begitu freelancer tidak
 * bisa memalsukan riwayat, misalnya menambah "Klien menyetujui kontrak".
 * Pemanggil WAJIB sudah memeriksa otorisasi atas projectId sebelum memanggil ini.
 *
 * Kegagalan mencatat event tidak membatalkan aksi utama; cukup dicatat di log
 * server, karena aksi (mis. proyek dibuat) sudah terjadi di database.
 */
export async function logEvent(
  projectId: string,
  actor: EventActor,
  type: EventType,
  meta: { [key: string]: Json | undefined } = {},
): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin
    .from("project_events")
    .insert({ project_id: projectId, actor, type, meta });

  if (error) {
    console.error("[events] gagal mencatat", type, "untuk", projectId, error.message);
  }
}
