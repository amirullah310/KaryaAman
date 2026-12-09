import { NextResponse } from "next/server";
import { z } from "zod";
import { resolveClientToken } from "@/lib/client-access";
import { canClientViewDeliverables } from "@/lib/project-status";
import { createAdminClient } from "@/lib/supabase/admin";

/** Umur signed URL preview: 5 menit (PRD F4). */
const PREVIEW_URL_TTL_SECONDS = 300;

/**
 * GET /api/client/[token]/deliverables/[id]/preview — preview ber-watermark untuk KLIEN.
 *
 * a. identitas   → token di-hash dan dicocokkan (resolveClientToken)
 * b. kepemilikan → karya dicari dengan project_id DARI TOKEN, jadi ID karya
 *                  proyek lain tidak bisa dipakai walau ditebak
 * c. status      → proyek sudah berjalan, karya `ready`
 *
 * Hanya membuat signed URL ke bucket `previews`. File asli tidak pernah
 * disentuh di sini, berapa pun status proyeknya.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/client/[token]/deliverables/[id]/preview">) {
  const { token, id } = await ctx.params;
  const project = await resolveClientToken(token);
  if (!project || !z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });
  }
  if (!canClientViewDeliverables(project.status)) {
    return NextResponse.json({ error: "Preview belum tersedia." }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data: deliverable } = await admin
    .from("deliverables")
    .select("preview_path, status")
    .eq("id", id)
    .eq("project_id", project.id)
    .maybeSingle();
  if (!deliverable) return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });
  if (deliverable.status !== "ready" || !deliverable.preview_path) {
    return NextResponse.json({ error: "Preview belum siap." }, { status: 409 });
  }

  const { data, error } = await admin.storage
    .from("previews")
    .createSignedUrl(deliverable.preview_path, PREVIEW_URL_TTL_SECONDS);
  if (error || !data) {
    console.error("[klien] gagal membuat signed URL preview", error?.message);
    return NextResponse.json({ error: "Preview tidak bisa dibuka. Coba lagi." }, { status: 500 });
  }

  const response = NextResponse.redirect(data.signedUrl, 302);
  response.headers.set("Cache-Control", "private, no-store");
  // URL halaman ini memuat token: jangan ikut terkirim sebagai Referer.
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
