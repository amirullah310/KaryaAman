import { NextResponse } from "next/server";
import { getClientDeliverables, resolveClientToken } from "@/lib/client-access";
import { canClientViewDeliverables } from "@/lib/project-status";

/**
 * GET /api/client/[token]/deliverables — daftar versi karya untuk KLIEN.
 *
 * Otorisasi hanya lewat token. Kolom yang dikembalikan sudah disaring di
 * getClientDeliverables(): tidak ada path bucket sama sekali, apalagi path
 * `originals`. Gambar preview diambil lewat endpoint `.../preview`.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/client/[token]/deliverables">) {
  const { token } = await ctx.params;
  const project = await resolveClientToken(token);
  if (!project) return NextResponse.json({ error: "Link tidak valid." }, { status: 404 });

  const items = canClientViewDeliverables(project.status) ? await getClientDeliverables(project.id) : [];

  return NextResponse.json(
    {
      items: items.map((d) => ({
        id: d.id,
        version: d.version,
        mimeType: d.mime_type,
        filename: d.original_filename,
        decision: d.client_decision,
        createdAt: d.created_at,
      })),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
