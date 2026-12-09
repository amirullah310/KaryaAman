import Image from "next/image";
import { Logo } from "@/components/shared/logo";
import contractAgreement from "@/public/aset/ilustrasi/kesepakatan-kontrak.webp";

/**
 * Kerangka halaman masuk/daftar: form di kiri, ilustrasi di kanan.
 * Di layar kecil ilustrasi disembunyikan agar form langsung terlihat.
 */
export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main className="grid flex-1 lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-5 py-8 sm:px-10">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-4xl font-semibold tracking-[-0.035em] text-ink">{title}</h1>
          <p className="mt-3 mb-8 text-muted-foreground">{description}</p>
          {children}
        </div>
      </div>

      <div className="hidden p-3 lg:block">
        <div className="relative h-full overflow-hidden rounded-[2rem] bg-ink">
          <Image
            src={contractAgreement}
            alt=""
            placeholder="blur"
            preload
            sizes="50vw"
            className="absolute inset-0 size-full object-cover"
          />
          {/* Kutipan di bawah gambar, di atas pita gelap agar kontras terjaga */}
          <figure className="absolute inset-x-3 bottom-3 rounded-[1.4rem] bg-ink p-6 text-white">
            <blockquote className="text-lg leading-snug font-medium tracking-tight">
              “Sepakat di awal, dibayar di akhir. Karya baru berpindah tangan setelah lunas.”
            </blockquote>
            <figcaption className="mt-3 text-sm text-white/60">Prinsip kerja KaryaAman</figcaption>
          </figure>
        </div>
      </div>
    </main>
  );
}
