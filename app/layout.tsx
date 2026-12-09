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
    template: "%s · KaryaAman",
  },
  description:
    "Workspace freelancer kreatif: kontrak sederhana, preview ber-watermark, revisi terhitung, dan file asli terbuka setelah lunas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
