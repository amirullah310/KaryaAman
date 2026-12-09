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
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
});
