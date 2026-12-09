"use server";

import { revalidatePath } from "next/cache";
import { requireFreelancer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/schemas";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const user = await requireFreelancer();

  // Validasi ulang di server: input dari browser tidak pernah dipercaya.
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data belum valid." };
  }
  const v = parsed.data;

  // Client sesi → RLS "profil: ubah milik sendiri" ikut menjaga. Filter id
  // memastikan hanya baris user ini yang tersentuh.
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: v.fullName,
      profession: v.profession,
      whatsapp: v.whatsapp,
      bank_name: v.bankName,
      bank_account_number: v.bankAccountNumber,
      bank_account_name: v.bankAccountName,
    })
    .eq("id", user.id);

  if (error) {
    console.error("[profil] gagal menyimpan:", error.message);
    return { ok: false, error: "Profil gagal disimpan. Coba lagi." };
  }

  // Nama tampil di header layout dashboard, jadi segarkan seluruh layout.
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}
