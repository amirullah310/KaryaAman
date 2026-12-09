"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireFreelancer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { projectSchema } from "@/lib/schemas";
import { generateProjectCode } from "@/lib/project-code";
import { logEvent } from "@/lib/events";

export type ProjectActionResult = { ok: false; error: string };

const projectIdSchema = z.uuid();
const MAX_CODE_ATTEMPTS = 5;

export async function createProject(input: unknown): Promise<ProjectActionResult> {
  const user = await requireFreelancer();
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data belum valid." };
  }
  const v = parsed.data;
  const supabase = await createClient();

  // Kode proyek dibuat acak; kalau kebetulan sudah dipakai (unique violation
  // 23505 pada kolom code), coba kode lain. Peluang bentrok sangat kecil.
  let projectId: string | null = null;
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS && !projectId; attempt++) {
    const { data, error } = await supabase
      .from("projects")
      .insert({
        // freelancer_id diambil dari sesi, BUKAN dari input form. RLS juga
        // menolak insert jika freelancer_id ≠ auth.uid().
        freelancer_id: user.id,
        code: generateProjectCode(),
        title: v.title,
        client_name: v.clientName,
        client_contact: v.clientContact,
        price: v.price,
        deadline: v.deadline,
        max_revisions: v.maxRevisions,
        extra_revision_fee: v.extraRevisionFee,
      })
      .select("id")
      .single();

    if (data) projectId = data.id;
    else if (error?.code !== "23505") {
      console.error("[proyek] gagal membuat:", error?.message);
      return { ok: false, error: "Proyek gagal dibuat. Coba lagi." };
    }
  }

  if (!projectId) return { ok: false, error: "Proyek gagal dibuat. Coba lagi." };

  await logEvent(projectId, "freelancer", "project_created", { title: v.title });
  revalidatePath("/dashboard");
  redirect(`/dashboard/proyek/${projectId}`);
}

export async function updateProject(id: string, input: unknown): Promise<ProjectActionResult> {
  const user = await requireFreelancer();
  if (!projectIdSchema.safeParse(id).success) return { ok: false, error: "Proyek tidak ditemukan." };

  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data belum valid." };
  }
  const v = parsed.data;
  const supabase = await createClient();

  // Kondisi status = 'draft' ada DI DALAM query update. Jika kontrak sudah
  // dikirim (status berubah), update tidak menyentuh baris apa pun, sehingga
  // harga/batas revisi tidak bisa diubah diam-diam setelah klien melihatnya.
  const { data, error } = await supabase
    .from("projects")
    .update({
      title: v.title,
      client_name: v.clientName,
      client_contact: v.clientContact,
      price: v.price,
      deadline: v.deadline,
      max_revisions: v.maxRevisions,
      extra_revision_fee: v.extraRevisionFee,
    })
    .eq("id", id)
    .eq("freelancer_id", user.id)
    .eq("status", "draft")
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("[proyek] gagal mengubah:", error.message);
    return { ok: false, error: "Perubahan gagal disimpan. Coba lagi." };
  }
  if (!data) {
    return { ok: false, error: "Proyek hanya bisa diubah selama masih draf." };
  }

  revalidatePath(`/dashboard/proyek/${id}`);
  revalidatePath("/dashboard");
  redirect(`/dashboard/proyek/${id}`);
}

export async function deleteProject(id: string): Promise<ProjectActionResult> {
  const user = await requireFreelancer();
  if (!projectIdSchema.safeParse(id).success) return { ok: false, error: "Proyek tidak ditemukan." };

  const supabase = await createClient();
  // Hanya draf yang boleh dihapus (dijaga juga oleh policy RLS delete).
  // Proyek yang sudah dikirim ke klien punya jejak yang harus tetap ada.
  const { data, error } = await supabase
    .from("projects")
    .delete()
    .eq("id", id)
    .eq("freelancer_id", user.id)
    .eq("status", "draft")
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("[proyek] gagal menghapus:", error.message);
    return { ok: false, error: "Proyek gagal dihapus. Coba lagi." };
  }
  if (!data) return { ok: false, error: "Hanya proyek draf yang bisa dihapus." };

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
