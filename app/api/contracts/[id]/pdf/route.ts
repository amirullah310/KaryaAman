import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getFreelancerOrNull } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { appOriginFrom, contractPdfResponse } from "@/lib/contract/pdf-response";

// @react-pdf/renderer butuh runtime Node.js (bukan edge).
export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * GET /api/contracts/[id]/pdf — PDF kontrak untuk FREELANCER (otorisasi sesi).
 * Pohon api/contracts/** sengaja hanya memakai sesi; klien punya route sendiri.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/contracts/[id]/pdf">) {
  const user = await getFreelancerOrNull();
  if (!user) return NextResponse.json({ error: "Silakan masuk dulu." }, { status: 401 });

  const { id } = await ctx.params;
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Kontrak tidak ditemukan." }, { status: 404 });
  }

  // Client sesi: RLS "kontrak: baca milik sendiri" hanya mengembalikan kontrak
  // dari proyek milik user ini. Kontrak orang lain → null → 404.
  const supabase = await createClient();
  const { data: contract } = await supabase.from("contracts").select("*").eq("id", id).maybeSingle();
  if (!contract) return NextResponse.json({ error: "Kontrak tidak ditemukan." }, { status: 404 });

  return contractPdfResponse(contract, appOriginFrom(request));
}
