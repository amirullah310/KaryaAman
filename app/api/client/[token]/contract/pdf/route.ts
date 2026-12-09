import { NextResponse, type NextRequest } from "next/server";
import { getCurrentContract, resolveClientToken } from "@/lib/client-access";
import { appOriginFrom, contractPdfResponse } from "@/lib/contract/pdf-response";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * GET /api/client/[token]/contract/pdf — PDF kontrak untuk KLIEN (otorisasi token).
 * Klien hanya bisa mengambil kontrak yang berlaku untuk proyek dari token itu;
 * tidak ada parameter ID kontrak yang bisa dimanipulasi.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/client/[token]/contract/pdf">) {
  const { token } = await ctx.params;
  const project = await resolveClientToken(token);
  if (!project) return NextResponse.json({ error: "Link tidak valid." }, { status: 404 });

  const contract = await getCurrentContract(project.id);
  if (!contract) return NextResponse.json({ error: "Kontrak belum tersedia." }, { status: 404 });

  return contractPdfResponse(contract, appOriginFrom(request));
}
