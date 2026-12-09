import { NextResponse } from "next/server";
import { z } from "zod";
import { fileTypeFromBuffer } from "file-type";
import { getFreelancerOrNull } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isDeliverableMime, isDetectedTypeAccepted, MAX_DELIVERABLE_BYTES, previewPath } from "@/lib/deliverables";
import { buildWatermarkLabel } from "@/lib/watermark-label";
import { UnreadablePdfError, watermarkImage, watermarkPdf } from "@/lib/watermark";
import { logEvent } from "@/lib/events";

// sharp dan pdf-lib butuh runtime Node.js; watermark gambar besar bisa lama.
export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * POST /api/deliverables/[id]/process — langkah 2 unggah karya (FREELANCER).
 *
 * Dipanggil browser setelah file selesai diunggah ke bucket `originals`.
 * Server mengunduh file asli, memeriksa ISI file (magic bytes, bukan ekstensi
 * atau Content-Type yang bisa dipalsukan), lalu membuat preview ber-watermark
 * di server dan menyimpannya ke bucket `previews`.
 */
export async function POST(_request: Request, ctx: RouteContext<"/api/deliverables/[id]/process">) {
  // (a) identitas: sesi freelancer.
  const user = await getFreelancerOrNull();
  if (!user) return NextResponse.json({ error: "Silakan masuk dulu." }, { status: 401 });

  const { id } = await ctx.params;
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });
  }

  // (b) kepemilikan: lewat client sesi, RLS hanya mengembalikan karya dan
  // proyek milik user ini. Milik orang lain → null → 404.
  const supabase = await createClient();
  const { data: deliverable } = await supabase.from("deliverables").select("*").eq("id", id).maybeSingle();
  if (!deliverable) return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });

  const { data: project } = await supabase
    .from("projects")
    .select("id, code, client_name, status")
    .eq("id", deliverable.project_id)
    .eq("freelancer_id", user.id)
    .maybeSingle();
  if (!project) return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });

  // (c) status: hanya karya yang baru diunggah, pada proyek yang masih berjalan.
  // Mencegah /process dipanggil ulang untuk menimpa preview yang sudah jadi.
  if (deliverable.status !== "uploading" || project.status !== "active") {
    return NextResponse.json({ error: "Karya ini sudah diproses atau proyek tidak lagi berjalan." }, { status: 409 });
  }

  const admin = createAdminClient();
  const setStatus = (status: "processing" | "ready" | "failed", extra: { preview_path?: string; size_bytes?: number } = {}) =>
    admin.from("deliverables").update({ status, ...extra }).eq("id", deliverable.id);

  // Tandai gagal + hapus file asli: file yang ditolak tidak disimpan.
  const reject = async (message: string) => {
    await admin.storage.from("originals").remove([deliverable.original_path]);
    await setStatus("failed");
    return NextResponse.json({ error: message }, { status: 422 });
  };

  await setStatus("processing");

  try {
    const { data: blob, error: downloadError } = await admin.storage
      .from("originals")
      .download(deliverable.original_path);
    if (downloadError || !blob) {
      await setStatus("failed");
      return NextResponse.json({ error: "File belum terunggah. Coba unggah ulang." }, { status: 422 });
    }
    const buffer = Buffer.from(await blob.arrayBuffer());

    // Ukuran yang dinyatakan browser saat unggah bisa dipalsukan; yang
    // menentukan adalah ukuran file yang benar-benar tersimpan.
    if (buffer.length === 0 || buffer.length > MAX_DELIVERABLE_BYTES) {
      return reject("Ukuran file harus di antara 1 byte dan 20 MB.");
    }

    // Magic bytes: file-type membaca beberapa byte awal file untuk menebak
    // tipe sebenarnya. File .exe yang diganti nama menjadi .png tetap
    // terdeteksi sebagai executable dan ditolak di sini.
    const detected = await fileTypeFromBuffer(buffer);
    if (!isDetectedTypeAccepted(deliverable.mime_type, detected?.mime) || !isDeliverableMime(deliverable.mime_type)) {
      return reject("Isi file tidak sesuai formatnya. Hanya JPG, PNG, WEBP, atau PDF asli yang diterima.");
    }

    // Watermark dibuat di SERVER, jadi file yang dikirim ke klien memang
    // sudah ber-watermark (bukan ditutupi CSS yang bisa dihapus).
    const label = buildWatermarkLabel(project.client_name, project.code, new Date());
    const isPdf = deliverable.mime_type === "application/pdf";
    let preview: Buffer;
    try {
      preview = isPdf ? await watermarkPdf(buffer, label) : await watermarkImage(buffer, label);
    } catch (error) {
      if (error instanceof UnreadablePdfError) {
        return reject("PDF tidak bisa dibaca (rusak atau terkunci kata sandi). Unggah PDF tanpa kata sandi.");
      }
      console.error("[deliverables] gagal membuat preview", error);
      return reject("Gambar tidak bisa diproses. Pastikan file tidak rusak.");
    }

    const path = previewPath(project.id, deliverable.id, deliverable.mime_type);
    const { error: uploadError } = await admin.storage.from("previews").upload(path, preview, {
      contentType: isPdf ? "application/pdf" : "image/webp",
      upsert: true,
    });
    if (uploadError) throw uploadError;

    await setStatus("ready", { preview_path: path, size_bytes: buffer.length });
    await logEvent(project.id, "freelancer", "deliverable_uploaded", { version: deliverable.version });

    return NextResponse.json({ status: "ready" });
  } catch (error) {
    // Error tak terduga: catat lengkap di server, tampilkan pesan ramah.
    console.error("[deliverables] gagal memproses karya", deliverable.id, error);
    await setStatus("failed");
    return NextResponse.json({ error: "Gagal memproses karya. Coba unggah ulang." }, { status: 500 });
  }
}
