import { z } from "zod";

// Skema zod bersama: dipakai di form (validasi cepat di browser) DAN di server
// action (validasi yang sebenarnya — input dari browser tidak pernah dipercaya).

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Format email tidak valid."));

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Kata sandi wajib diisi."),
});
export type SignInInput = z.infer<typeof signInSchema>;

export const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(120, "Nama maksimal 120 karakter."),
  email,
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72, "Kata sandi maksimal 72 karakter."),
});
export type SignUpInput = z.infer<typeof signUpSchema>;
