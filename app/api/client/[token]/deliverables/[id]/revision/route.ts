import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDecidableDeliverable, resolveClientToken } from "@/lib/client-access";
import { evaluateRevisionRequest, revisionRequestSchema } from "@/lib/revisions";
import { createAdminClient } from "@/lib/supabase/admin";
import { logEvent } from "@/lib/events";
import { formatRupiah } from "@/lib/format";

/**
 * POST /api/client/[token]/deliverables/[id]/revision — klien meminta revisi.
 *
 * a. identitas   → token (resolveClientToken)
 * b. kepemilikan → karya harus milik proyek dari token, dan versi terbaru
 * c. status      → proyek `active`, karya belum diputuskan
 *
 * Batas revisi dihitung DI SINI dari data database (jumlah revisi tercatat +
 * angka kontrak di tabel projects), bukan dari angka yang dikirim browser.
 * Jadi memanggil API langsung tidak bisa melewati batas (PRD F5).
 */
export async function POST(request: NextRequest, ctx: RouteContext<"/api/client/[token]/deliverables/[id]/revision">) {
  const { token, id } = await ctx.params;
  const project = await resolveClientToken(token);
  if (!project || !z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }
  const parsed = revisionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Catatan belum lengkap." }, { status: 422 });
  }
  const input = parsed.data;

  if (project.status !== "active") {
    return NextResponse.json({ error: "Revisi sudah tidak bisa diminta untuk proyek ini." }, { status: 409 });
  }

  const target = await getDecidableDeliverable(project.id, id);
  if (!target.ok) return NextResponse.json({ error: target.error }, { status: target.status });

  // Ronde berikutnya = jumlah revisi yang sudah tercatat + 1.
  const admin = createAdminClient();
  const { count, error: countError } = await admin
    .from("revision_requests")
    .select("id", { count: "exact", head: true })
    .eq("project_id", project.id);
  if (countError || count === null) {
    console.error("[revisi] gagal menghitung revisi:", countError?.message);
    return NextResponse.json({ error: "Permintaan revisi gagal. Coba lagi." }, { status: 500 });
  }

  const verdict = evaluateRevisionRequest({
    previousRounds: count,
    policy: { maxRevisions: project.max_revisions, extraRevisionFee: project.extra_revision_fee },
    acceptExtraFee: input.acceptExtraFee,
  });
  if (!verdict.allowed) {
    return verdict.reason === "limit_reached"
      ? NextResponse.json({ error: "Batas revisi sesuai kontrak sudah habis." }, { status: 403 })
      : NextResponse.json(
          {
            error: `Revisi ini di luar kontrak dan dikenai biaya ${formatRupiah(project.extra_revision_fee)}. Centang persetujuan biaya dulu.`,
          },
          { status: 422 },
        );
  }

  // Langkah 1: "klaim" keputusan atas versi ini. Syarat client_decision IS NULL
  // membuat hanya satu request yang menang bila klien klik ganda / dua tab.
  const { data: claimed, error: claimError } = await admin
    .from("deliverables")
    .update({ client_decision: "revision_requested", decided_at: new Date().toISOString() })
    .eq("id", target.deliverable.id)
    .eq("project_id", project.id)
    .eq("status", "ready")
    .is("client_decision", null)
    .select("id");
  if (claimError) {
    console.error("[revisi] gagal menandai karya:", claimError.message);
    return NextResponse.json({ error: "Permintaan revisi gagal. Coba lagi." }, { status: 500 });
  }
  if (!claimed?.length) {
    return NextResponse.json({ error: "Versi ini sudah kamu putuskan sebelumnya." }, { status: 409 });
  }

  // Langkah 2: catat revisinya. unique(project_id, round) dan unique(deliverable_id)
  // di database menjadi pengaman terakhir terhadap ronde ganda.
  const { error: insertError } = await admin.from("revision_requests").insert({
    project_id: project.id,
    deliverable_id: target.deliverable.id,
    round: verdict.round,
    notes: input.notes,
    is_extra: verdict.isExtra,
  });
  if (insertError) {
    // Kembalikan keputusan agar klien bisa mencoba lagi (tidak ada revisi "setengah jadi").
    await admin
      .from("deliverables")
      .update({ client_decision: null, decided_at: null })
      .eq("id", target.deliverable.id);
    if (insertError.code === "23505") {
      return NextResponse.json({ error: "Data revisi baru saja berubah. Muat ulang halaman." }, { status: 409 });
    }
    console.error("[revisi] gagal menyimpan revisi:", insertError.message);
    return NextResponse.json({ error: "Permintaan revisi gagal. Coba lagi." }, { status: 500 });
  }

  await logEvent(project.id, "client", "revision_requested", {
    version: target.deliverable.version,
    round: verdict.round,
    is_extra: verdict.isExtra,
  });

  return NextResponse.json({ ok: true, round: verdict.round, isExtra: verdict.isExtra });
}
