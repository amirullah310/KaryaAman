import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

// Halaman sementara. Landing lengkap dikerjakan di Fase 7.
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
        <ShieldCheck className="size-7" aria-hidden />
      </span>
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        Karyamu aman sampai dibayar lunas.
      </h1>
      <p className="text-muted-foreground">
        Kontrak sederhana, preview ber-watermark, revisi terhitung, dan file asli
        baru terbuka setelah klien membayar.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild size="lg" className="bg-coral text-white hover:bg-coral/90">
          <Link href="/daftar">Daftar gratis</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/masuk">Masuk</Link>
        </Button>
      </div>
    </main>
  );
}
