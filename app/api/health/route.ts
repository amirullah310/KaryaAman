import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { safeEqual } from "@/lib/secure-compare";

/**
 * GET /api/health — dipanggil GitHub Actions (keepalive.yml) tiap 2 hari.
 * Query ringan ke database membuat proyek Supabase gratis tetap "aktif" dan
 * tidak di-pause selama masa penjurian.
 *
 * Dilindungi header x-healthcheck-secret supaya orang luar tidak bisa
 * memakainya untuk membebani database.
 */
export async function GET(request: NextRequest) {
  const expected = process.env.HEALTHCHECK_SECRET;
  const provided = request.headers.get("x-healthcheck-secret");

  // Jika secret belum dikonfigurasi di server, endpoint selalu menolak.
  if (!expected || !provided || !safeEqual(provided, expected)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const admin = createAdminClient();
  // head: true → hanya menghitung, tanpa mengirim isi baris.
  const { error } = await admin.from("profiles").select("id", { count: "exact", head: true });

  if (error) {
    console.error("[health] query database gagal:", error.message);
    return NextResponse.json({ ok: false, db: "error" }, { status: 503 });
  }

  return NextResponse.json(
    { ok: true, db: "ok", time: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
