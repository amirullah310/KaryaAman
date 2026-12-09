import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Vitest hanya untuk fungsi murni di lib/ (tanpa DOM, tanpa Next).
export default defineConfig({
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts"],
    passWithNoTests: true,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
      // Lihat test/server-only-stub.ts: modul server (mis. lib/watermark.ts)
      // tetap bisa diuji tanpa melonggarkan penjaga di aplikasi.
      "server-only": fileURLToPath(new URL("./test/server-only-stub.ts", import.meta.url)),
    },
  },
});
