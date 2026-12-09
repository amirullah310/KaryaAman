import { NextResponse, type NextRequest } from "next/server";
import { getClientIp, getCurrentContract, resolveClientToken } from "@/lib/client-access";
import { createAdminClient } from "@/lib/supabase/admin";
import { acceptContractSchema } from "@/lib/schemas";
import { logEvent } from "@/lib/events";

/**
 * POST /api/client/[token]/contract/accept — klien menyetujui kontrak.
 *
 * Pemeriksaan (AGENTS.md invarian 6):
 *  a. identitas   → token di URL di-hash lalu dicocokkan (resolveClientToken)
 *  b. kepemilikan → kontrak harus milik proyek dari token tersebut
 *  c. status      → proyek harus 'awaiting_agreement', kontrak 'sent'
 * Perubahan status dilakukan fungsi SQL accept_contract dalam satu transaksi.
 */
export async function POST(request: NextRequest, ctx: RouteContext<"/api/client/[token]/contract/accept">) {
  const { token } = await ctx.params;
  const project = await resolveClientToken(token);
  if (!project) return NextResponse.json({ error: "Link tidak valid." }, { status: 404 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }
  const parsed = acceptContractSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data belum lengkap." },
      { status: 422 },
    );
  }
  const input = parsed.data;

  if (project.status !== "awaiting_agreement") {
    return NextResponse.json({ error: "Kontrak ini sudah tidak menunggu persetujuan." }, { status: 409 });
  }

  const contract = await getCurrentContract(project.id);
  if (!contract || contract.id !== input.contractId || contract.terms_hash !== input.termsHash) {
    return NextResponse.json(
      { error: "Kontrak baru saja diperbarui freelancer. Muat ulang halaman dan baca versi terbaru." },
      { status: 409 },
    );
  }

  const admin = createAdminClient();
  const { data: accepted, error } = await admin.rpc("accept_contract", {
    p_project_id: project.id,
    p_contract_id: contract.id,
    p_terms_hash: input.termsHash,
    p_name: input.name,
    p_ip: getClientIp(request.headers) ?? "",
    p_user_agent: (request.headers.get("user-agent") ?? "").slice(0, 300),
  });

  if (error) {
    console.error("[klien] accept_contract gagal:", error.message);
    return NextResponse.json({ error: "Persetujuan gagal disimpan. Coba lagi." }, { status: 500 });
  }
  if (!accepted) {
    // Kalah balapan dengan request lain (klik ganda / revisi bersamaan).
    return NextResponse.json({ error: "Kontrak sudah berubah. Muat ulang halaman." }, { status: 409 });
  }

  await logEvent(project.id, "client", "contract_accepted", {
    version: contract.version,
    name: input.name,
  });

  return NextResponse.json({ ok: true });
}
