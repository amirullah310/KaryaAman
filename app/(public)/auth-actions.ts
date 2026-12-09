"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signInSchema, signUpSchema } from "@/lib/schemas";

export type AuthActionResult = { error?: string; info?: string };

/**
 * Hanya izinkan redirect ke halaman dashboard internal. Tanpa pengecekan ini,
 * link seperti /masuk?next=https://situs-jahat.com bisa dipakai untuk
 * mengarahkan korban ke situs lain setelah login (open redirect).
 */
function safeNextPath(next: unknown): string {
  if (typeof next === "string" && next.startsWith("/dashboard") && !next.startsWith("//")) {
    return next;
  }
  return "/dashboard";
}

// Pesan error Supabase diterjemahkan ke Bahasa Indonesia; pesan mentah hanya di log server.
function friendlyAuthError(code: string | undefined): string {
  switch (code) {
    case "invalid_credentials":
      return "Email atau kata sandi salah.";
    case "user_already_exists":
    case "email_exists":
      return "Email ini sudah terdaftar. Silakan masuk.";
    case "email_not_confirmed":
      return "Email belum dikonfirmasi. Cek kotak masuk email kamu.";
    case "weak_password":
      return "Kata sandi terlalu lemah. Gunakan kombinasi yang lebih kuat.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";
    default:
      return "Terjadi kesalahan. Silakan coba lagi.";
  }
}

export async function signIn(input: unknown, next?: string): Promise<AuthActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return { error: "Data yang diisi belum valid." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    console.error("[auth] signIn gagal:", error.code, error.message);
    return { error: friendlyAuthError(error.code) };
  }

  redirect(safeNextPath(next));
}

export async function signUp(input: unknown): Promise<AuthActionResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) return { error: "Data yang diisi belum valid." };

  const { fullName, email, password } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    // full_name dibaca oleh trigger handle_new_user() untuk mengisi tabel profiles.
    options: { data: { full_name: fullName } },
  });
  if (error) {
    console.error("[auth] signUp gagal:", error.code, error.message);
    return { error: friendlyAuthError(error.code) };
  }

  // Jika "Confirm email" aktif di Supabase, belum ada sesi sampai email dikonfirmasi.
  if (!data.session) {
    return { info: "Akun dibuat. Cek email kamu untuk konfirmasi, lalu masuk." };
  }

  redirect("/dashboard");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/masuk");
}
