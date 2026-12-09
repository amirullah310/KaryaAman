import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = { title: "Daftar" };

export default function SignUpPage() {
  return (
    <AuthShell
      title="Buat akun freelancer"
      description="Gratis. Lindungi karyamu dari klien yang menghilang."
    >
      <SignUpForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="font-semibold text-primary hover:underline">
          Masuk
        </Link>
      </p>
    </AuthShell>
  );
}
