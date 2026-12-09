import { NextResponse } from "next/server";
import { z } from "zod";
import { getFreelancerOrNull } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Umur signed URL preview: 5 menit (PRD F4). */
const PREVIEW_URL_TTL_SECONDS = 300;

/**
 * GET /api/deliverables/[id]/preview — preview ber-watermark untuk FREELANCER.
 *
 * Mengarahkan (302) ke signed URL bucket `previews` yang berumur 5 menit,
 * sehingga bisa dipakai langsung sebagai <img src> atau tautan. Bucket tetap
 * privat; URL publik permanen tidak pernah dibuat.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/deliverables/[id]/preview">) {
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
    .select("preview_path, status")
    .eq("id", id)
    .maybeSingle();
  if (!deliverable) return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });
  if (deliverable.status !== "ready" || !deliverable.preview_path) {
    return NextResponse.json({ error: "Preview belum siap." }, { status: 409 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from("previews")
    .createSignedUrl(deliverable.preview_path, PREVIEW_URL_TTL_SECONDS);
  if (error || !data) {
    console.error("[deliverables] gagal membuat signed URL preview", error?.message);
    return NextResponse.json({ error: "Preview tidak bisa dibuka. Coba lagi." }, { status: 500 });
  }

  const response = NextResponse.redirect(data.signedUrl, 302);
  // Redirect ini memuat URL bertanda tangan: jangan disimpan cache.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
