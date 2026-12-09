import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

// Font di-host sendiri oleh next/font (tanpa request ke Google saat runtime).
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "KaryaAman — Lindungi karya, pastikan dibayar",
    template: "%s | KaryaAman",
  },
  description:
    "Workspace freelancer kreatif: kontrak sederhana, preview ber-watermark, revisi terhitung, dan file asli terbuka setelah lunas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" data-scroll-behavior="smooth" className={`${jakarta.variable} h-full antialiased`}>
      {/* suppressHydrationWarning: ekstensi browser (mis. penerjemah/konverter)
          sering menyisipkan atribut ke <body> sebelum React berjalan, sehingga
          muncul peringatan hydration palsu. Ini hanya mengabaikan beda ATRIBUT
          di <body> itu sendiri; kesalahan di dalam halaman tetap dilaporkan. */}
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        {/* Skip link (WCAG 2.4.1): pengguna keyboard bisa melompati navigasi.
            Tersembunyi sampai difokus dengan Tab. */}
        <a
          href="#konten"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Langsung ke konten
        </a>
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
