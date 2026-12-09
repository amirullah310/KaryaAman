import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Masuk" };

export default async function SignInPage({ searchParams }: PageProps<"/masuk">) {
  // Next.js 16: searchParams adalah Promise.
  const { next } = await searchParams;

  return (
    <AuthShell title="Masuk" description="Kelola proyek dan pantau pembayaran klienmu.">
      <SignInForm next={typeof next === "string" ? next : undefined} />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-semibold text-primary hover:underline">
          Daftar
        </Link>
      </p>
    </AuthShell>
  );
}
