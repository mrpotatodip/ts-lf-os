import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "#/": `${resolve(import.meta.dirname, "src")}/` },
  },
  test: { hookTimeout: 60_000, testTimeout: 30_000 },
});
