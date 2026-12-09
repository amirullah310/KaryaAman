import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/database.types";

/**
 * Mengambil user tervalidasi untuk request ini.
 * `cache()` dari React membuat pemanggilan berulang dalam SATU request
 * (layout + halaman) hanya memanggil Supabase Auth sekali. Cache ini tidak
 * dibagi antar-request/antar-user.
 */
const getCurrentUser = cache(async (): Promise<User | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/**
 * Mengambil user yang sedang login, atau mengarahkan ke /masuk.
 *
 * Memakai `getUser()`, BUKAN `getSession()`: getSession hanya membaca cookie
 * apa adanya (bisa dipalsukan), sedangkan getUser memvalidasi token ke server
 * Supabase Auth. Untuk keputusan otorisasi kita butuh yang tervalidasi.
 */
export async function requireFreelancer(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");
  return user;
}

/**
 * Versi untuk Route Handler: tidak redirect, mengembalikan null supaya
 * handler bisa membalas 401 JSON.
 */
export async function getFreelancerOrNull(): Promise<User | null> {
  return getCurrentUser();
}

/**
 * Memastikan proyek ada DAN milik user yang login.
 *
 * Query lewat client sesi, sehingga RLS menyaring baris milik orang lain;
 * filter `freelancer_id` ditambahkan juga sebagai lapisan kedua (defense in
 * depth) kalau suatu saat policy RLS salah konfigurasi.
 * Proyek milik orang lain dan proyek yang tidak ada sama-sama 404, supaya
 * penyerang tidak bisa menebak ID proyek yang valid.
 */
export async function requireProjectOwner(
  projectId: string,
): Promise<{ user: User; project: Tables<"projects"> }> {
  const user = await requireFreelancer();
  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("freelancer_id", user.id)
    .maybeSingle();

  if (!project) notFound();
  return { user, project };
}

/**
 * Versi untuk server action / route handler: tidak redirect atau 404, tapi
 * mengembalikan null agar pemanggil bisa membalas pesan error yang ramah.
 */
export async function getOwnedProject(
  projectId: string,
): Promise<{ user: User; project: Tables<"projects"> } | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  // Tolak ID yang bukan UUID sebelum menyentuh database.
  if (!/^[0-9a-f-]{36}$/i.test(projectId)) return null;

  const supabase = await createClient();
  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("freelancer_id", user.id)
    .maybeSingle();

  return project ? { user, project } : null;
}
