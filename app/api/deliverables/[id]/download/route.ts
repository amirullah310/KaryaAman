import { NextResponse } from "next/server";
import { z } from "zod";
import { getFreelancerOrNull } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Umur signed URL file asli: 60 detik (invarian keamanan #2). */
const ORIGINAL_URL_TTL_SECONDS = 60;

/**
 * GET /api/deliverables/[id]/download — unduh file ASLI untuk FREELANCER.
 *
 * Freelancer pemilik selalu boleh mengunduh karyanya sendiri, apa pun status
 * proyeknya. (Endpoint klien terpisah di api/client/[token]/** dan hanya
 * membuka file asli setelah lunas.) Mengarahkan ke signed URL 60 detik dengan
 * nama file asli sebagai nama unduhan.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/deliverables/[id]/download">) {
  const user = await getFreelancerOrNull();
  if (!user) return NextResponse.json({ error: "Silakan masuk dulu." }, { status: 401 });

  const { id } = await ctx.params;
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });
  }

  // Kepemilikan lewat RLS: client sesi hanya melihat karya proyek miliknya.
  const supabase = await createClient();
  const { data: deliverable } = await supabase
    .from("deliverables")
    .select("original_path, original_filename, status")
    .eq("id", id)
    .maybeSingle();
  if (!deliverable) return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });
  // File yang ditolak (failed) sudah dihapus; yang masih diunggah belum lengkap.
  if (deliverable.status !== "ready") {
    return NextResponse.json({ error: "File belum siap diunduh." }, { status: 409 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from("originals")
    .createSignedUrl(deliverable.original_path, ORIGINAL_URL_TTL_SECONDS, {
      download: deliverable.original_filename,
    });
  if (error || !data) {
    console.error("[deliverables] gagal membuat signed URL unduhan", error?.message);
    return NextResponse.json({ error: "File tidak bisa diunduh. Coba lagi." }, { status: 500 });
  }

  const response = NextResponse.redirect(data.signedUrl, 302);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
