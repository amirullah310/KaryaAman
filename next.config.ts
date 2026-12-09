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
};

export default nextConfig;
