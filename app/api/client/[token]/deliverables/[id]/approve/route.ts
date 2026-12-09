import { NextResponse } from "next/server";
import { z } from "zod";
import { getDecidableDeliverable, resolveClientToken } from "@/lib/client-access";
import { createAdminClient } from "@/lib/supabase/admin";
import { logEvent } from "@/lib/events";

/**
 * POST /api/client/[token]/deliverables/[id]/approve — klien menyetujui hasil.
 *
 * a. identitas   → token (resolveClientToken)
 * b. kepemilikan → karya milik proyek dari token, versi ready terbaru
 * c. status      → proyek `active` → menjadi `awaiting_payment`
 *
 * Setelah ini revisi tidak bisa diminta lagi dan tagihan diterbitkan (Fase 5).
 */
export async function POST(_request: Request, ctx: RouteContext<"/api/client/[token]/deliverables/[id]/approve">) {
  const { token, id } = await ctx.params;
  const project = await resolveClientToken(token);
  if (!project || !z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });
  }
  if (project.status !== "active") {
    return NextResponse.json({ error: "Hasil karya proyek ini sudah tidak menunggu persetujuan." }, { status: 409 });
  }

  const target = await getDecidableDeliverable(project.id, id);
  if (!target.ok) return NextResponse.json({ error: target.error }, { status: target.status });

  const admin = createAdminClient();

  // Langkah 1: klaim keputusan (hanya satu request yang bisa menang).
  const { data: claimed, error: claimError } = await admin
    .from("deliverables")
    .update({ client_decision: "approved", decided_at: new Date().toISOString() })
    .eq("id", target.deliverable.id)
    .eq("project_id", project.id)
    .eq("status", "ready")
    .is("client_decision", null)
    .select("id");
  if (claimError) {
    console.error("[setujui] gagal menandai karya:", claimError.message);
    return NextResponse.json({ error: "Persetujuan gagal disimpan. Coba lagi." }, { status: 500 });
  }
  if (!claimed?.length) {
    return NextResponse.json({ error: "Versi ini sudah kamu putuskan sebelumnya." }, { status: 409 });
  }

  // Langkah 2: pindahkan status proyek, dengan syarat status lama masih `active`
  // agar transisi tidak bisa dilompati atau terjadi dua kali.
  const { data: moved, error: moveError } = await admin
    .from("projects")
    .update({ status: "awaiting_payment" })
    .eq("id", project.id)
    .eq("status", "active")
    .select("id");
  if (moveError || !moved?.length) {
    // Batalkan langkah 1 supaya karya dan proyek tidak pernah tidak sinkron.
    await admin
      .from("deliverables")
      .update({ client_decision: null, decided_at: null })
      .eq("id", target.deliverable.id);
    if (moveError) console.error("[setujui] gagal mengubah status proyek:", moveError.message);
    return NextResponse.json(
      { error: moveError ? "Persetujuan gagal disimpan. Coba lagi." : "Status proyek baru saja berubah. Muat ulang halaman." },
      { status: moveError ? 500 : 409 },
    );
  }

  await logEvent(project.id, "client", "deliverable_approved", { version: target.deliverable.version });

  return NextResponse.json({ ok: true });
}
