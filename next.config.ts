import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents sengaja TIDAK diaktifkan: hampir semua halaman bergantung pada
  // sesi login (dinamis), dan route watermark butuh `export const runtime = 'nodejs'`
  // yang tidak didukung saat cacheComponents aktif.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Font TTF untuk watermark harus ikut dibundel ke fungsi serverless Vercel,
  // karena di sana tidak ada font sistem (lihat .agents/rules/files-watermark.md).
  outputFileTracingIncludes: {
    "/api/**": ["./assets/fonts/**"],
  },
  async headers() {
    // Halaman & API klien memuat token rahasia di URL.
    const clientTokenHeaders = [
      // Browser tidak mengirim URL (beserta token) ke situs lain lewat Referer.
      { key: "Referrer-Policy", value: "no-referrer" },
      // Jangan diindeks mesin pencari walau link tersebar.
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      // Jangan disimpan cache bersama (CDN/proxy kantor/warnet).
      { key: "Cache-Control", value: "private, no-store" },
    ];
    return [
      {
        // Header keamanan dasar untuk semua halaman.
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      { source: "/p/:token*", headers: clientTokenHeaders },
      { source: "/api/client/:path*", headers: clientTokenHeaders },
    ];
  },
};

export default nextConfig;
