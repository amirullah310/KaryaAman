import { NextResponse } from "next/server";
import { getOwnedProject } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { deliverableUploadSchema, originalPath } from "@/lib/deliverables";

/**
 * POST /api/deliverables — langkah 1 unggah karya (FREELANCER, otorisasi sesi).
 *
 * File TIDAK dikirim lewat endpoint ini (batas body Vercel ~4,5 MB). Server
 * hanya mencatat baris `deliverables` berstatus `uploading` lalu membuat
 * signed upload URL sekali pakai; browser mengunggah langsung ke Storage.
 * Isi file baru diperiksa di langkah /process.
 */
export async function POST(request: Request) {
  // (c) validasi input dulu (zod) supaya request rusak tidak menyentuh database.
  const body: unknown = await request.json().catch(() => null);
  const parsed = deliverableUploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data unggahan tidak valid." }, { status: 400 });
  }
  const { projectId, filename, mime, size } = parsed.data;

  // (a) identitas + (b) kepemilikan: getOwnedProject memakai sesi (RLS) dan
  // filter freelancer_id. Bukan pemilik / belum login → null.
  const owned = await getOwnedProject(projectId);
  if (!owned) {
    return NextResponse.json({ error: "Proyek tidak ditemukan atau sesi berakhir." }, { status: 404 });
  }

  // (c) status: karya hanya boleh diunggah saat proyek berjalan, yaitu setelah
  // klien menyetujui kontrak dan sebelum klien menyetujui hasil.
  if (owned.project.status !== "active") {
    return NextResponse.json(
      { error: "Karya hanya bisa diunggah setelah klien menyetujui kontrak dan sebelum hasil disetujui." },
      { status: 409 },
    );
  }

  const admin = createAdminClient();

  // Versi baru = versi terbesar + 1. Jika dua unggahan berjalan bersamaan dan
  // mendapat nomor yang sama, constraint unique(project_id, version) di
  // database menolak salah satunya (ditangani di bawah sebagai 409).
  const { data: latest } = await admin
    .from("deliverables")
    .select("version")
    .eq("project_id", projectId)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  const version = (latest?.version ?? 0) + 1;

  const deliverableId = crypto.randomUUID();
  const path = originalPath(projectId, deliverableId, mime);

  const { error: insertError } = await admin.from("deliverables").insert({
    id: deliverableId,
    project_id: projectId,
    version,
    original_path: path,
    original_filename: filename,
    mime_type: mime,
    size_bytes: size,
    status: "uploading",
  });
  if (insertError) {
    console.error("[deliverables] gagal membuat baris", insertError.message);
    const conflict = insertError.code === "23505";
    return NextResponse.json(
      { error: conflict ? "Ada unggahan lain yang sedang berjalan. Coba lagi." : "Gagal menyiapkan unggahan. Coba lagi." },
      { status: conflict ? 409 : 500 },
    );
  }

  // Signed upload URL: hanya berlaku untuk path ini, sekali pakai, dan
  // berumur terbatas. Bucket `originals` tetap privat.
  const { data: signed, error: signError } = await admin.storage.from("originals").createSignedUploadUrl(path);
  if (signError || !signed) {
    console.error("[deliverables] gagal membuat signed upload URL", signError?.message);
    await admin.from("deliverables").delete().eq("id", deliverableId);
    return NextResponse.json({ error: "Gagal menyiapkan unggahan. Coba lagi." }, { status: 500 });
  }

  // URL ini hanya dikirim ke freelancer pemilik, bukan ke klien.
  return NextResponse.json({ deliverableId, version, uploadUrl: signed.signedUrl });
}
